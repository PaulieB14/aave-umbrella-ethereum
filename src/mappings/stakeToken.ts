import { BigInt } from "@graphprotocol/graph-ts";
import {
  Deposit,
  Withdraw,
  StakerCooldownUpdated,
  Slashed,
  CooldownChanged,
  UnstakeWindowChanged,
  Paused,
  Unpaused,
} from "../../generated/StkGHO/StakeToken";
import {
  StakeAction,
  UnstakeAction,
  CooldownEvent,
  SlashEvent,
} from "../../generated/schema";
import { getEventId } from "../helpers/ids";
import {
  getOrCreateStaker,
  getOrCreateStakeToken,
  getOrCreateProtocol,
} from "../helpers/initializers";

export function handleDeposit(event: Deposit): void {
  let stakeTokenAddress = event.address;
  let staker = getOrCreateStaker(
    event.params.owner,
    stakeTokenAddress,
    event.block.timestamp,
    event.block.number
  );

  // Update running balances
  staker.shares = staker.shares.plus(event.params.shares);
  staker.totalDeposited = staker.totalDeposited.plus(event.params.assets);
  staker.save();

  // Update pool total
  let stakeToken = getOrCreateStakeToken(
    stakeTokenAddress,
    event.block.timestamp,
    event.block.number
  );
  stakeToken.totalStaked = stakeToken.totalStaked.plus(event.params.shares);
  stakeToken.save();

  let id = getEventId(event);
  let action = new StakeAction(id);
  action.stakeToken = stakeTokenAddress;
  action.staker = staker.id;
  action.sender = event.params.sender;
  action.owner = event.params.owner;
  action.assets = event.params.assets;
  action.shares = event.params.shares;
  action.blockNumber = event.block.number;
  action.blockTimestamp = event.block.timestamp;
  action.transactionHash = event.transaction.hash;
  action.save();
}

export function handleWithdraw(event: Withdraw): void {
  let stakeTokenAddress = event.address;
  let staker = getOrCreateStaker(
    event.params.owner,
    stakeTokenAddress,
    event.block.timestamp,
    event.block.number
  );

  // Update running balances
  staker.shares = staker.shares.minus(event.params.shares);
  staker.totalWithdrawn = staker.totalWithdrawn.plus(event.params.assets);
  staker.save();

  // Update pool total
  let stakeToken = getOrCreateStakeToken(
    stakeTokenAddress,
    event.block.timestamp,
    event.block.number
  );
  stakeToken.totalStaked = stakeToken.totalStaked.minus(event.params.shares);
  stakeToken.save();

  let id = getEventId(event);
  let action = new UnstakeAction(id);
  action.stakeToken = stakeTokenAddress;
  action.staker = staker.id;
  action.sender = event.params.sender;
  action.receiver = event.params.receiver;
  action.owner = event.params.owner;
  action.assets = event.params.assets;
  action.shares = event.params.shares;
  action.blockNumber = event.block.number;
  action.blockTimestamp = event.block.timestamp;
  action.transactionHash = event.transaction.hash;
  action.save();
}

export function handleStakerCooldownUpdated(
  event: StakerCooldownUpdated
): void {
  let stakeTokenAddress = event.address;
  let staker = getOrCreateStaker(
    event.params.user,
    stakeTokenAddress,
    event.block.timestamp,
    event.block.number
  );

  // Update staker's cooldown state
  staker.cooldownAmount = event.params.amount;
  staker.cooldownEnd = event.params.endOfCooldown;
  staker.cooldownUnstakeWindow = event.params.unstakeWindow;
  staker.save();

  let id = getEventId(event);
  let cooldown = new CooldownEvent(id);
  cooldown.stakeToken = stakeTokenAddress;
  cooldown.staker = staker.id;
  cooldown.user = event.params.user;
  cooldown.amount = event.params.amount;
  cooldown.endOfCooldown = event.params.endOfCooldown;
  cooldown.unstakeWindow = event.params.unstakeWindow;
  cooldown.blockNumber = event.block.number;
  cooldown.blockTimestamp = event.block.timestamp;
  cooldown.transactionHash = event.transaction.hash;
  cooldown.save();
}

export function handleSlashed(event: Slashed): void {
  let stakeTokenAddress = event.address;

  let id = getEventId(event);
  let slash = new SlashEvent(id);
  slash.stakeToken = stakeTokenAddress;
  slash.reserve = event.params.destination; // destination receives the slashed funds
  slash.amount = event.params.amount;
  slash.fee = BigInt.fromI32(0); // fee is on the Umbrella-level event
  slash.destination = event.params.destination;
  slash.blockNumber = event.block.number;
  slash.blockTimestamp = event.block.timestamp;
  slash.transactionHash = event.transaction.hash;
  slash.save();
}

export function handleCooldownChanged(event: CooldownChanged): void {
  let stakeToken = getOrCreateStakeToken(
    event.address,
    event.block.timestamp,
    event.block.number
  );
  stakeToken.cooldownSeconds = event.params.newCooldown;
  stakeToken.save();
}

export function handleUnstakeWindowChanged(
  event: UnstakeWindowChanged
): void {
  let stakeToken = getOrCreateStakeToken(
    event.address,
    event.block.timestamp,
    event.block.number
  );
  stakeToken.unstakeWindow = event.params.newUnstakeWindow;
  stakeToken.save();
}

export function handlePaused(event: Paused): void {
  let stakeToken = getOrCreateStakeToken(
    event.address,
    event.block.timestamp,
    event.block.number
  );
  stakeToken.isPaused = true;
  stakeToken.save();
}

export function handleUnpaused(event: Unpaused): void {
  let stakeToken = getOrCreateStakeToken(
    event.address,
    event.block.timestamp,
    event.block.number
  );
  stakeToken.isPaused = false;
  stakeToken.save();
}
