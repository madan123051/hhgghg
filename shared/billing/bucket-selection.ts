export type UserBalance = {
    tierBalance: number;
    packBalance: number;
};

export type BalanceBucket = "tier" | "pack";

export type KeyPollenType = "quest" | "paid";

/**
 * Preflight "can the caller afford this estimate" check. This is intentionally
 * a different question from the authoritative bucket ladder in
 * `atomicDeductUserBalance`: that function chooses *which* bucket to write to
 * when money actually moves; this one only asks whether *enough exists* to let
 * the request proceed before any mutation.
 *
 * The two therefore need not use identical thresholds. This preflight clamps
 * negative estimates to zero and accepts zero-cost coverage. The write path
 * skips non-positive charges entirely; for a positive actual charge, it uses
 * Quest Pollen when that bucket covers the charge, otherwise any positive paid
 * balance, and finally Quest Pollen debt when the paid balance is non-positive.
 */
export function canCoverEstimatedCharge(
    balances: UserBalance,
    estimatedCost: number,
    isPaidOnly = false,
    keyPollenType?: KeyPollenType | null,
): boolean {
    const threshold = Math.max(0, estimatedCost);

    // paidOnly stays strict: the flag means "must hold paid balance", a
    // positive-balance requirement rather than a cost-coverage one. A paid-only
    // model is never free, so no zero-balance caller needs to get through.
    // paidOnly takes precedence over keyPollenType — you can't route a
    // paid-only model through the quest bucket.
<<<<<<< HEAD
    if (isPaidOnly) return balances.packBalance > threshold;
=======
    if (isPaidOnly) return balances.packBalance >= threshold;
>>>>>>> 3bace2907 (fix: correct pollen type precedence and add database migration)

    // Key-level pollen type restriction (only applies to non-paidOnly models).
    if (keyPollenType === "quest") return balances.tierBalance >= threshold;
    if (keyPollenType === "paid") return balances.packBalance >= threshold;

    // Cost coverage, so a zero-priced model is covered by a zero balance.
    return (
        balances.tierBalance >= threshold || balances.packBalance >= threshold
    );
}
