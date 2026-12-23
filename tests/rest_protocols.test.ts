import { describe, expect, test } from "bun:test";
import { directionTone, protocolTone } from "../src/site/rest/protocol_tone";
import { protocolChannel, protocolChannels, protocolMessage, protocolMessages } from "../src/site/rest/rest_protocols";
import { restReleases } from "../src/site/rest/rest_releases";
import type { RestService } from "../src/site/types/rest_service.type";

function releasePrefix(service: RestService): string {
  const release = restReleases[service];

  return `https://github.com/WildanFrananda/${release.repository}/blob/${release.commit}/`;
}

describe("protocol tones", () => {
  test("every supported protocol and direction maps to a visual tone", () => {
    expect(protocolTone("mqtt")).toBe("blue");
    expect(protocolTone("turn")).toBe("orange");
    expect(protocolTone("amqp")).toBe("green");
    expect(directionTone("publish")).toBe("green");
    expect(directionTone("subscribe")).toBe("blue");
    expect(directionTone("consume")).toBe("orange");
  });
});

describe("protocol channels and messages", () => {
  test("channel and message ids are unique", () => {
    const ids = [...protocolChannels.map((c) => c.id), ...protocolMessages.map((m) => m.id)];

    expect(ids.filter((id, index) => ids.indexOf(id) !== index)).toEqual([]);
  });

  test("lookup throws for unknown channel or message", () => {
    expect(() => protocolChannel("missing")).toThrow('no protocol channel "missing"');
    expect(() => protocolMessage("missing")).toThrow('no protocol message "missing"');
  });

  for (const channel of protocolChannels) {
    describe(channel.id, () => {
      const prefix = `rest.${channel.service}.`;

      test("id and texts belong to its service", () => {
        const keys = [
          channel.summary,
          channel.transport,
          channel.access,
          ...(channel.limits === undefined ? [] : [channel.limits]),
          ...channel.fields.map((field) => field.rule),
          ...channel.outcomes.map((outcome) => outcome.when)
        ];

        expect(channel.id.startsWith(`${channel.service}.`)).toBe(true);
        expect(keys.filter((key) => !key.startsWith(prefix))).toEqual([]);
      });

      test("every source link is pinned to the release production runs", () => {
        const links = [channel.source, ...channel.outcomes.map((outcome) => outcome.source)];

        expect(links.filter((link) => !link.href.startsWith(releasePrefix(channel.service)))).toEqual([]);
      });
    });
  }

  for (const message of protocolMessages) {
    describe(message.id, () => {
      const prefix = `rest.${message.service}.`;

      test("belongs to a declared channel of the same protocol", () => {
        const channel = protocolChannel(message.channel);

        expect(channel.protocol).toBe(message.protocol);
        expect(message.id.startsWith(`${channel.id}.`)).toBe(true);
      });

      test("texts belong to its service", () => {
        const keys = [
          message.summary,
          message.delivery,
          ...message.fields.map((field) => field.rule),
          ...message.outcomes.map((outcome) => outcome.when)
        ];

        expect(keys.filter((key) => !key.startsWith(prefix))).toEqual([]);
      });

      test("every source link is pinned to the release production runs", () => {
        const links = [message.source, ...message.outcomes.map((outcome) => outcome.source)];

        expect(links.filter((link) => !link.href.startsWith(releasePrefix(message.service)))).toEqual([]);
      });

      test("schema links to a gRPC reference anchor", () => {
        expect(message.schema.href.startsWith("/apis/grpc/")).toBe(true);
        expect(message.schema.href.includes("#")).toBe(true);
      });
    });
  }
});
