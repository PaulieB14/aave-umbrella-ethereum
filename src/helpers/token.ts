import { Address, Bytes } from "@graphprotocol/graph-ts";
import { IERC20 } from "../../generated/Umbrella/IERC20";
import { Token } from "../../generated/schema";

export function getOrCreateToken(address: Bytes): Token {
  let token = Token.load(address);
  if (token == null) {
    token = new Token(address);
    let contract = IERC20.bind(Address.fromBytes(address));

    let nameCall = contract.try_name();
    token.name = nameCall.reverted ? "Unknown" : nameCall.value;

    let symbolCall = contract.try_symbol();
    token.symbol = symbolCall.reverted ? "???" : symbolCall.value;

    let decimalsCall = contract.try_decimals();
    token.decimals = decimalsCall.reverted ? 18 : decimalsCall.value;

    token.save();
  }
  return token;
}
