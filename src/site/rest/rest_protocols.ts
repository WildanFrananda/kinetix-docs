import { communicationChannels, communicationMessages } from "./protocols/communication";
import type { ProtocolChannel } from "../types/protocol_channel.type";
import type { ProtocolMessage } from "../types/protocol_message.type";

export const protocolChannels: readonly ProtocolChannel[] = [...communicationChannels];

export const protocolMessages: readonly ProtocolMessage[] = [...communicationMessages];

export function protocolChannel(id: string): ProtocolChannel {
  const channel = protocolChannels.find((candidate) => candidate.id === id);

  if (channel === undefined) {
    throw new Error(`no protocol channel "${id}"`);
  }

  return channel;
}

export function protocolMessage(id: string): ProtocolMessage {
  const message = protocolMessages.find((candidate) => candidate.id === id);

  if (message === undefined) {
    throw new Error(`no protocol message "${id}"`);
  }

  return message;
}
