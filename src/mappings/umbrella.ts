import { BigInt } from "@graphprotocol/graph-ts";
import {
  UmbrellaStakeTokenCreated,
  StakeTokenSlashed,
  SlashingConfigurationChanged,
  SlashingConfigurationRemoved,
  DeficitOffsetChanged,
  PendingDeficitChanged,
  DeficitOffsetCovered,
  PendingDeficitCovered,
  ReserveDeficitCovered,
} from "../../generated/Umbrella/Umbrella";
import { StakeTokenTemplate } from "../../generated/templates";
import { SlashEvent, DeficitCoverage } from "../../generated/schema";
import { getEventId } from "../helpers/ids";
import { getOrCreateToken } from "../helpers/token";
import {
  getOrCreateProtocol,
  getOrCreateStakeToken,
  getOrCreateSlashingConfig,
  getOrCreateReserveDeficit,
} from "../helpers/initializers";

export function handleUmbrellaStakeTokenCreated(
  event: UmbrellaStakeTokenCreated
): void {
  let stakeToken = getOrCreateStakeToken(
    event.params.umbrellaStake,
    event.block.timestamp,
    event.block.number
  );
  stakeToken.underlying = event.params.underlying;
  stakeToken.name = event.params.name;
  stakeToken.symbol = event.params.symbol;

  // Resolve underlying token metadata
  let underlyingToken = getOrCreateToken(event.params.underlying);
  stakeToken.underlyingToken = underlyingToken.id;
  stakeToken.save();

  // Start indexing events from the new stake token
  StakeTokenTemplate.create(event.params.umbrellaStake);
}

export function handleStakeTokenSlashed(event: StakeTokenSlashed): void {
  let id = getEventId(event);
  let slash = new SlashEvent(id);
  slash.stakeToken = event.params.umbrellaStake;
  slash.reserve = event.params.reserve;
  slash.amount = event.params.amount;
  slash.fee = event.params.fee;
  slash.destination = event.address;
  slash.blockNumber = event.block.number;
  slash.blockTimestamp = event.block.timestamp;
  slash.transactionHash = event.transaction.hash;
  slash.save();

  let protocol = getOrCreateProtocol();
  protocol.totalSlashEvents = protocol.totalSlashEvents.plus(
    BigInt.fromI32(1)
  );
  protocol.save();
}

export function handleSlashingConfigChanged(
  event: SlashingConfigurationChanged
): void {
  let config = getOrCreateSlashingConfig(
    event.params.reserve,
    event.params.umbrellaStake
  );
  config.liquidationFee = event.params.liquidationFee;
  config.underlyingOracle = event.params.umbrellaStakeUnderlyingOracle;
  config.isActive = true;
  config.save();
}

export function handleSlashingConfigRemoved(
  event: SlashingConfigurationRemoved
): void {
  let config = getOrCreateSlashingConfig(
    event.params.reserve,
    event.params.umbrellaStake
  );
  config.isActive = false;
  config.save();
}

export function handleDeficitOffsetChanged(
  event: DeficitOffsetChanged
): void {
  let deficit = getOrCreateReserveDeficit(event.params.reserve);
  deficit.deficitOffset = event.params.newDeficitOffset;
  deficit.save();
}

export function handlePendingDeficitChanged(
  event: PendingDeficitChanged
): void {
  let deficit = getOrCreateReserveDeficit(event.params.reserve);
  deficit.pendingDeficit = event.params.newPendingDeficit;
  deficit.save();
}

export function handleDeficitOffsetCovered(
  event: DeficitOffsetCovered
): void {
  let id = getEventId(event);
  let coverage = new DeficitCoverage(id);
  let deficit = getOrCreateReserveDeficit(event.params.reserve);
  coverage.reserveDeficit = deficit.id;
  coverage.reserve = event.params.reserve;
  coverage.amount = event.params.amount;
  coverage.coverageType = "offset";
  coverage.blockNumber = event.block.number;
  coverage.blockTimestamp = event.block.timestamp;
  coverage.transactionHash = event.transaction.hash;
  coverage.save();

  deficit.totalDeficitCovered = deficit.totalDeficitCovered.plus(
    event.params.amount.toBigDecimal()
  );
  deficit.save();

  let protocol = getOrCreateProtocol();
  protocol.totalDeficitCovered = protocol.totalDeficitCovered.plus(
    event.params.amount.toBigDecimal()
  );
  protocol.save();
}

export function handlePendingDeficitCovered(
  event: PendingDeficitCovered
): void {
  let id = getEventId(event);
  let coverage = new DeficitCoverage(id);
  let deficit = getOrCreateReserveDeficit(event.params.reserve);
  coverage.reserveDeficit = deficit.id;
  coverage.reserve = event.params.reserve;
  coverage.amount = event.params.amount;
  coverage.coverageType = "pending";
  coverage.blockNumber = event.block.number;
  coverage.blockTimestamp = event.block.timestamp;
  coverage.transactionHash = event.transaction.hash;
  coverage.save();

  deficit.totalDeficitCovered = deficit.totalDeficitCovered.plus(
    event.params.amount.toBigDecimal()
  );
  deficit.save();

  let protocol = getOrCreateProtocol();
  protocol.totalDeficitCovered = protocol.totalDeficitCovered.plus(
    event.params.amount.toBigDecimal()
  );
  protocol.save();
}

export function handleReserveDeficitCovered(
  event: ReserveDeficitCovered
): void {
  let id = getEventId(event);
  let coverage = new DeficitCoverage(id);
  let deficit = getOrCreateReserveDeficit(event.params.reserve);
  coverage.reserveDeficit = deficit.id;
  coverage.reserve = event.params.reserve;
  coverage.amount = event.params.amount;
  coverage.coverageType = "reserve";
  coverage.blockNumber = event.block.number;
  coverage.blockTimestamp = event.block.timestamp;
  coverage.transactionHash = event.transaction.hash;
  coverage.save();

  deficit.totalDeficitCovered = deficit.totalDeficitCovered.plus(
    event.params.amount.toBigDecimal()
  );
  deficit.save();

  let protocol = getOrCreateProtocol();
  protocol.totalDeficitCovered = protocol.totalDeficitCovered.plus(
    event.params.amount.toBigDecimal()
  );
  protocol.save();
}
