import { BigDecimal, BigInt, Bytes } from "@graphprotocol/graph-ts";
import {
  UmbrellaProtocol,
  StakeToken,
  Staker,
  SlashingConfig,
  RewardConfig,
  ReserveDeficit,
} from "../../generated/schema";
import {
  PROTOCOL_ID,
  getStakerId,
  getSlashingConfigId,
  getRewardConfigId,
} from "./ids";
import { getOrCreateToken } from "./token";

const ZERO = BigInt.fromI32(0);
const ZERO_BD = BigDecimal.fromString("0");
const ZERO_ADDRESS = Bytes.fromHexString(
  "0x0000000000000000000000000000000000000000"
);

export function getOrCreateProtocol(): UmbrellaProtocol {
  let protocol = UmbrellaProtocol.load(PROTOCOL_ID);
  if (protocol == null) {
    protocol = new UmbrellaProtocol(PROTOCOL_ID);
    protocol.totalSlashEvents = ZERO;
    protocol.totalDeficitCovered = ZERO_BD;
    protocol.totalRewardsClaimed = ZERO_BD;
    protocol.save();
  }
  return protocol;
}

export function getOrCreateStakeToken(
  address: Bytes,
  timestamp: BigInt,
  blockNumber: BigInt
): StakeToken {
  let stakeToken = StakeToken.load(address);
  if (stakeToken == null) {
    let protocol = getOrCreateProtocol();
    stakeToken = new StakeToken(address);
    stakeToken.protocol = protocol.id;
    stakeToken.address = address;
    stakeToken.underlying = ZERO_ADDRESS;
    stakeToken.underlyingToken = null;
    stakeToken.name = "";
    stakeToken.symbol = "";
    stakeToken.cooldownSeconds = ZERO;
    stakeToken.unstakeWindow = ZERO;
    stakeToken.totalStaked = ZERO;
    stakeToken.isPaused = false;
    stakeToken.createdAt = timestamp;
    stakeToken.createdAtBlock = blockNumber;
    stakeToken.save();
  }
  return stakeToken;
}

export function getOrCreateStaker(
  user: Bytes,
  stakeTokenAddress: Bytes,
  timestamp: BigInt,
  blockNumber: BigInt
): Staker {
  let id = getStakerId(user, stakeTokenAddress);
  let staker = Staker.load(id);
  if (staker == null) {
    let stakeToken = getOrCreateStakeToken(
      stakeTokenAddress,
      timestamp,
      blockNumber
    );
    staker = new Staker(id);
    staker.user = user;
    staker.stakeToken = stakeToken.id;
    staker.shares = ZERO;
    staker.totalDeposited = ZERO;
    staker.totalWithdrawn = ZERO;
    staker.totalRewardsClaimed = ZERO;
    staker.accruedRewards = ZERO;
    staker.cooldownAmount = ZERO;
    staker.cooldownEnd = ZERO;
    staker.cooldownUnstakeWindow = ZERO;
    staker.save();
  }
  return staker;
}

export function getOrCreateSlashingConfig(
  reserve: Bytes,
  stakeTokenAddress: Bytes
): SlashingConfig {
  let id = getSlashingConfigId(reserve, stakeTokenAddress);
  let config = SlashingConfig.load(id);
  if (config == null) {
    let token = getOrCreateToken(reserve);
    config = new SlashingConfig(id);
    config.reserve = reserve;
    config.reserveToken = token.id;
    config.stakeToken = stakeTokenAddress;
    config.liquidationFee = ZERO;
    config.underlyingOracle = ZERO_ADDRESS;
    config.isActive = true;
    config.save();
  }
  return config;
}

export function getOrCreateRewardConfig(
  stakeTokenAddress: Bytes,
  rewardToken: Bytes
): RewardConfig {
  let id = getRewardConfigId(stakeTokenAddress, rewardToken);
  let config = RewardConfig.load(id);
  if (config == null) {
    let token = getOrCreateToken(rewardToken);
    config = new RewardConfig(id);
    config.stakeToken = stakeTokenAddress;
    config.rewardToken = rewardToken;
    config.rewardTokenInfo = token.id;
    config.maxEmissionPerSecond = ZERO;
    config.distributionEnd = ZERO;
    config.rewardPayer = ZERO_ADDRESS;
    config.rewardIndex = ZERO;
    config.save();
  }
  return config;
}

export function getOrCreateReserveDeficit(reserve: Bytes): ReserveDeficit {
  let deficit = ReserveDeficit.load(reserve);
  if (deficit == null) {
    let token = getOrCreateToken(reserve);
    deficit = new ReserveDeficit(reserve);
    deficit.reserve = reserve;
    deficit.reserveToken = token.id;
    deficit.deficitOffset = ZERO;
    deficit.pendingDeficit = ZERO;
    deficit.totalDeficitCovered = ZERO_BD;
    deficit.save();
  }
  return deficit;
}
