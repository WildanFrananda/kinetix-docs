import type { ProtocolDirection } from "../types/protocol_direction.type";
import type { ProtocolKind } from "../types/protocol_kind.type";
import type { RestTone } from "../types/rest_tone.type";

export function protocolTone(protocol: ProtocolKind): RestTone {
  if (protocol === "turn") {
    return "orange";
  }

  if (protocol === "amqp") {
    return "green";
  }

  return "blue";
}

export function directionTone(direction: ProtocolDirection): RestTone {
  if (direction === "publish") {
    return "green";
  }

  if (direction === "consume") {
    return "orange";
  }

  return "blue";
}
