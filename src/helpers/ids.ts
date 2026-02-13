import { Bytes, ethereum } from "@graphprotocol/graph-ts";

export const PROTOCOL_ID = Bytes.fromHexString("0x01");

export function getEventId(event: ethereum.Event): Bytes {
  return event.transaction.hash.concatI32(event.logIndex.toI32());
}

export function getStakerId(user: Bytes, stakeToken: Bytes): Bytes {
  return user.concat(stakeToken);
}

export function getSlashingConfigId(reserve: Bytes, stakeToken: Bytes): Bytes {
  return reserve.concat(stakeToken);
}

export function getRewardConfigId(stakeToken: Bytes, rewardToken: Bytes): Bytes {
  return stakeToken.concat(rewardToken);
}
