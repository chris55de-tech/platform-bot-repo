// Botti "The Wolf" Engine — INANNA 5-Wallet Sweep & Equal 3-Way Build
// Safety Default: LIVE_TRADE = false (Dry-Run Mode until explicitly authorized)

const CONFIG = {
  LIVE_TRADE: false,
  BOTTI_DESK: "0xcd668E0f1CA37Ac4A07733b42f01A9433d42f052",
  OWNER_COLD: "0x6e219346Cc69584768467a29eA48c88c03B23c43",
  REPAY_MULTIPLIER: 1.25,
  BOTTI_FUEL_PCT: 0.20,
  EQUAL_BUILD_PCT: 0.80,
  MIN_ETH_SWEEP_USD: 2.00,
  EQUAL_BUILD_TARGETS: [
    { symbol: "DOGE", chain: "Base", token: "cbDOGE", share: 1 / 3 },
    { symbol: "SONIC", chain: "Sonic", token: "S", share: 1 / 3 },
    { symbol: "MONAD", chain: "Monad", token: "MON", share: 1 / 3 }
  ],
  PROTECTED_FAVORITES: ["DEGEN", "BNKR", "STX", "BTC", "CBBTC", "WETH", "WBTC", "TBTC"],
  QUARANTINE_BLOCKLIST: [
    "HOOD", "HOOD10", "LILPEPE", "JUMPER", "JBOLT", "BASECOIN", "XRP20",
    "HOLDER", "SPRK", "XYZVERSE", "DOGECOIN", "SONNE", "BASEY", "MANTA",
    "VANGUARD", "VTHO_SOL", "FLR_SOL", "ONE_SOL", "STRIDE_SOL", "PI_SOL", "ORDI_BNB"
  ]
};

const QUEUED_BATCH_1_4 = [
  { wallet: "cbW-01", chain: "Base", symbol: "UXRP", usd: 0.53 },
  { wallet: "cbW-01", chain: "Base", symbol: "TIBBIR", usd: 0.43 },
  { wallet: "cbW-01", chain: "Base", symbol: "GITLAWB", usd: 0.27 },
  { wallet: "cbW-01", chain: "Blast", symbol: "PONS", usd: 0.36 },
  { wallet: "cbW-01", chain: "Solana", symbol: "WOFL", usd: 0.21 },
  { wallet: "cbW-02", chain: "Solana", symbol: "BITTY", usd: 0.99 },
  { wallet: "cbW-02", chain: "Solana", symbol: "ORDI", usd: 0.66 },
  { wallet: "cbW-03", chain: "Solana", symbol: "HNT", usd: 0.75 },
  { wallet: "cbW-03", chain: "Solana", symbol: "BSKT", usd: 0.70 },
  { wallet: "cbW-03", chain: "Solana", symbol: "SAC", usd: 0.47 },
  { wallet: "cbW-03", chain: "Solana", symbol: "ORDI", usd: 0.38 },
  { wallet: "cbW-03", chain: "Solana", symbol: "CATE", usd: 0.23 },
  { wallet: "cbW-04", chain: "Base", symbol: "TOWNS", usd: 0.23 },
  { wallet: "cbW-04", chain: "Base", symbol: "JOOCE", usd: 0.24 },
  { wallet: "cbW-04", chain: "Base", symbol: "BONSAICOIN", usd: 0.13 },
  { wallet: "cbW-04", chain: "Base", symbol: "WEIRDO", usd: 0.12 },
  { wallet: "cbW-04", chain: "Base", symbol: "CHOMP", usd: 0.12 },
  { wallet: "cbW-04", chain: "Base", symbol: "BASED", usd: 0.11 },
  { wallet: "cbW-04", chain: "Arbitrum", symbol: "XAI", usd: 0.94 },
  { wallet: "cbW-04", chain: "Arbitrum", symbol: "TIA.N", usd: 0.63 },
  { wallet: "cbW-04", chain: "Arbitrum", symbol: "APE", usd: 0.42 },
  { wallet: "cbW-04", chain: "Arbitrum", symbol: "ADOGE", usd: 0.34 },
  { wallet: "cbW-04", chain: "Arbitrum", symbol: "GNS", usd: 0.27 },
  { wallet: "cbW-04", chain: "Arbitrum", symbol: "AIUS", usd: 0.26 },
  { wallet: "cbW-04", chain: "Polygon", symbol: "DCI", usd: 0.40 },
  { wallet: "cbW-04", chain: "Polygon", symbol: "CMC20", usd: 0.40 },
  { wallet: "cbW-04", chain: "Polygon", symbol: "CASHCAT", usd: 0.21 }
];

let ledger = {
  borrowedDebtUSD: 0,
  bottiFuelUSD: 0,
  dogeBuildUSD: 0,
  sonicBuildUSD: 0,
  monadBuildUSD: 0
};

function recordBorrowUSD(amountUSD) {
  ledger.borrowedDebtUSD += amountUSD * CONFIG.REPAY_MULTIPLIER;
}

function isSafeToSweep(item) {
  const sym = item.symbol.toUpperCase();
  if (CONFIG.PROTECTED_FAVORITES.includes(sym)) return false;
  if (CONFIG.QUARANTINE_BLOCKLIST.includes(sym)) return false;
  if (item.chain === "Ethereum" && item.usd < CONFIG.MIN_ETH_SWEEP_USD) return false;
  return item.usd > 0;
}

function runWolfSweep(batch) {
  let sweepableUSD = 0;
  for (const item of batch) {
    if (isSafeToSweep(item)) {
      sweepableUSD += item.usd;
    }
  }

  console.log("=== BOTTI 'THE WOLF' ENGINE ===");
  console.log("Mode:", CONFIG.LIVE_TRADE ? "LIVE EXECUTION" : "SAFE DRY-RUN (NO TX)");
  console.log("Verified Sweepable Total: $" + sweepableUSD.toFixed(2));

  if (ledger.borrowedDebtUSD > 0) {
    const repay = Math.min(sweepableUSD, ledger.borrowedDebtUSD);
    ledger.borrowedDebtUSD -= repay;
    sweepableUSD -= repay;
    console.log("1.25x Borrow Repayment Cleared: $" + repay.toFixed(2));
  }

  const fuel = sweepableUSD * CONFIG.BOTTI_FUEL_PCT;
  const buildPool = sweepableUSD * CONFIG.EQUAL_BUILD_PCT;
  const perTarget = buildPool / 3;

  ledger.bottiFuelUSD += fuel;
  ledger.dogeBuildUSD += perTarget;
  ledger.sonicBuildUSD += perTarget;
  ledger.monadBuildUSD += perTarget;

  console.log("[20.00%] Botti Fuel & Ops : $" + fuel.toFixed(2));
  console.log("[26.67%] Wallet 1 -> DOGE : $" + perTarget.toFixed(2));
  console.log("[26.67%] Wallet 1 -> SONIC: $" + perTarget.toFixed(2));
  console.log("[26.67%] Wallet 1 -> MONAD: $" + perTarget.toFixed(2));
}

runWolfSweep(QUEUED_BATCH_1_4);
