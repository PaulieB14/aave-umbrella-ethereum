# Aave Umbrella Ethereum Subgraph

Indexes Aave's [Umbrella protocol](https://aave.com/docs/aave-v3/umbrella) on Ethereum mainnet — staking lifecycle, slashing, cooldowns, deficit coverage, and reward distribution.

**Subgraph endpoint:** https://api.studio.thegraph.com/query/111767/aave-umbrella-ethereum/v0.0.2

## What it indexes

23 events across 6 contracts, starting from block 22,638,170 (June 5, 2025):

| Contract | Address | Events |
|----------|---------|--------|
| Umbrella | `0xD400fc38ED4732893174325693a63C30ee3881a8` | StakeTokenCreated, Slashed, SlashingConfig, DeficitCoverage |
| RewardsController | `0x4655Ce3D625a63d30bA704087E52B4C31E38188B` | RewardClaimed, ConfigUpdated, IndexUpdated, UserDataUpdated |
| stkGHO.v1 | `0x4f827A63755855cDf3e8f3bcD20265C833f15033` | Deposit, Withdraw, Cooldown, Paused/Unpaused |
| stkwaEthUSDC.v1 | `0x6bf183243FdD1e306ad2C4450BC7dcf6f0bf8Aa6` | Same as above |
| stkwaEthUSDT.v1 | `0xA484Ab92fe32B143AEE7019fC1502b1dAA522D31` | Same as above |
| stkwaEthWETH.v1 | `0xaAFD07D53A7365D3e9fb6F3a3B09EC19676B73Ce` | Same as above |

Future stake tokens created via `UmbrellaStakeTokenCreated` are automatically indexed via a dynamic template.

## Why use this subgraph

**No other Umbrella-specific subgraph exists.** The token-api only indexes ERC-20 transfers. None of the protocol-specific events (staking, slashing, cooldowns, rewards, deficit coverage) are indexed anywhere else.

- **Whale & staker intelligence** — Full leaderboard of every staker per pool with balances, lifetime stats, and reward history. The Aave UI only shows your own position.
- **Cooldown monitoring** — Track every cooldown activation with amounts and expiry timestamps. Pools are currently full — this data lets you predict when capacity frees up.
- **Deficit coverage history** — Records every bad-debt backstop event, critical for assessing Umbrella's safety performance. Invisible on the UI.
- **Slashing configuration map** — Which stake token backstops which reserve and at what liquidation fee.
- **Reward emission tracking** — Emission rate history, distribution end dates, and per-staker accrued unclaimed rewards.
- **Human-readable token metadata** — All addresses resolved to names/symbols/decimals via on-chain ERC20 calls.

## Example queries

### Protocol overview

```graphql
{
  umbrellaProtocols {
    totalSlashEvents
    totalDeficitCovered
    totalRewardsClaimed
  }
  stakeTokens {
    symbol
    totalStaked
    isPaused
    cooldownSeconds
    unstakeWindow
    underlyingToken {
      name
      symbol
      decimals
    }
  }
}
```

### Top stakers by pool

```graphql
{
  stakers(
    first: 10
    orderBy: shares
    orderDirection: desc
    where: { stakeToken: "0x4f827a63755855cdf3e8f3bcd20265c833f15033" }
  ) {
    user
    shares
    totalDeposited
    totalWithdrawn
    totalRewardsClaimed
    accruedRewards
    cooldownAmount
    cooldownEnd
  }
}
```

### Active cooldowns (upcoming exits / pool openings)

```graphql
{
  stakers(
    where: { cooldownAmount_gt: "0" }
    orderBy: cooldownAmount
    orderDirection: desc
  ) {
    user
    cooldownAmount
    cooldownEnd
    cooldownUnstakeWindow
    shares
    stakeToken {
      symbol
    }
  }
}
```

### Stakers who fully exited

```graphql
{
  stakers(
    where: { shares: "0", totalDeposited_gt: "0" }
    orderBy: totalDeposited
    orderDirection: desc
    first: 10
  ) {
    user
    totalDeposited
    totalWithdrawn
    totalRewardsClaimed
    stakeToken {
      symbol
    }
  }
}
```

### Biggest deposits ever

```graphql
{
  stakeActions(first: 10, orderBy: assets, orderDirection: desc) {
    owner
    assets
    shares
    blockTimestamp
    transactionHash
    stakeToken {
      symbol
    }
  }
}
```

### Biggest reward claims

```graphql
{
  rewardClaims(first: 10, orderBy: amount, orderDirection: desc) {
    user
    amount
    rewardTokenInfo {
      symbol
      decimals
    }
    stakeToken {
      symbol
    }
    blockTimestamp
    transactionHash
  }
}
```

### Deficit coverage history

```graphql
{
  reserveDeficits {
    reserveToken {
      name
      symbol
      decimals
    }
    deficitOffset
    pendingDeficit
    totalDeficitCovered
    coverageEvents {
      amount
      coverageType
      blockTimestamp
      transactionHash
    }
  }
}
```

### Slashing configuration map

```graphql
{
  slashingConfigs(where: { isActive: true }) {
    reserveToken {
      name
      symbol
    }
    stakeToken {
      symbol
    }
    liquidationFee
    isActive
  }
}
```

### Reward emission config

```graphql
{
  rewardConfigs {
    stakeToken {
      symbol
    }
    rewardTokenInfo {
      symbol
    }
    maxEmissionPerSecond
    distributionEnd
    rewardPayer
  }
}
```

### Recent cooldown events

```graphql
{
  cooldownEvents(first: 10, orderBy: blockTimestamp, orderDirection: desc) {
    user
    amount
    endOfCooldown
    unstakeWindow
    blockTimestamp
    stakeToken {
      symbol
    }
  }
}
```

## Build & deploy

```bash
npm install
graph codegen && graph build
graph auth <your-auth-token>
graph deploy aave-umbrella-ethereum
```

## Schema

See [schema.graphql](schema.graphql) for all entity definitions.
