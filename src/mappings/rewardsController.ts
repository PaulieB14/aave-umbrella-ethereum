import { BigInt } from "@graphprotocol/graph-ts";
import {
  RewardConfigUpdated,
  RewardClaimed,
  RewardIndexUpdated,
  RewardInitialized,
  TargetLiquidityUpdated,
  ClaimerSet,
  UserDataUpdated,
} from "../../generated/RewardsController/RewardsController";
import { RewardClaim, RewardConfigChange } from "../../generated/schema";
import { getEventId } from "../helpers/ids";
import { getOrCreateToken } from "../helpers/token";
import {
  getOrCreateRewardConfig,
  getOrCreateStaker,
  getOrCreateProtocol,
} from "../helpers/initializers";

export function handleRewardConfigUpdated(event: RewardConfigUpdated): void {
  let config = getOrCreateRewardConfig(
    event.params.asset,
    event.params.reward
  );
  config.maxEmissionPerSecond = event.params.maxEmissionPerSecond;
  config.distributionEnd = event.params.distributionEnd;
  config.rewardPayer = event.params.rewardPayer;
  config.save();

  // Save history
  let rewardToken = getOrCreateToken(event.params.reward);
  let id = getEventId(event);
  let change = new RewardConfigChange(id);
  change.stakeToken = event.params.asset;
  change.rewardToken = event.params.reward;
  change.rewardTokenInfo = rewardToken.id;
  change.maxEmissionPerSecond = event.params.maxEmissionPerSecond;
  change.distributionEnd = event.params.distributionEnd;
  change.rewardPayer = event.params.rewardPayer;
  change.blockNumber = event.block.number;
  change.blockTimestamp = event.block.timestamp;
  change.transactionHash = event.transaction.hash;
  change.save();
}

export function handleRewardClaimed(event: RewardClaimed): void {
  let staker = getOrCreateStaker(
    event.params.user,
    event.params.asset,
    event.block.timestamp,
    event.block.number
  );

  // Update staker lifetime rewards
  staker.totalRewardsClaimed = staker.totalRewardsClaimed.plus(
    event.params.amount
  );
  staker.save();

  let rewardToken = getOrCreateToken(event.params.reward);
  let id = getEventId(event);
  let claim = new RewardClaim(id);
  claim.stakeToken = event.params.asset;
  claim.staker = staker.id;
  claim.rewardToken = event.params.reward;
  claim.rewardTokenInfo = rewardToken.id;
  claim.user = event.params.user;
  claim.receiver = event.params.receiver;
  claim.amount = event.params.amount;
  claim.blockNumber = event.block.number;
  claim.blockTimestamp = event.block.timestamp;
  claim.transactionHash = event.transaction.hash;
  claim.save();

  let protocol = getOrCreateProtocol();
  protocol.totalRewardsClaimed = protocol.totalRewardsClaimed.plus(
    event.params.amount.toBigDecimal()
  );
  protocol.save();
}

export function handleRewardIndexUpdated(event: RewardIndexUpdated): void {
  let config = getOrCreateRewardConfig(
    event.params.asset,
    event.params.reward
  );
  config.rewardIndex = event.params.newIndex;
  config.save();
}

export function handleRewardInitialized(event: RewardInitialized): void {
  // Ensure the reward config entity exists
  getOrCreateRewardConfig(event.params.asset, event.params.reward);
}

export function handleTargetLiquidityUpdated(
  event: TargetLiquidityUpdated
): void {
  // This is informational — could extend StakeToken entity if needed
}

export function handleClaimerSet(event: ClaimerSet): void {
  // This is a delegation event — could add a ClaimerDelegation entity if needed
}

export function handleUserDataUpdated(event: UserDataUpdated): void {
  let staker = getOrCreateStaker(
    event.params.user,
    event.params.asset,
    event.block.timestamp,
    event.block.number
  );
  staker.accruedRewards = staker.accruedRewards.plus(
    event.params.accruedFromLastUpdate
  );
  staker.save();
}
