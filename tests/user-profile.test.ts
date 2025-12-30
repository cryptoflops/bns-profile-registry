import { describe, expect, it } from "vitest";
import { Cl } from "@stacks/transactions";

const accounts = simnet.getAccounts();
const wallet1 = accounts.get("wallet_1")!;
const wallet2 = accounts.get("wallet_2")!;

describe("user-profile contract tests", () => {
  it("allows a user to set their profile", () => {
    const bio = "Building the future of Stacks.";
    const website = "https://cryptoflops.btc";
    const avatar = "https://avatars.githubusercontent.com/u/1";

    const { result } = simnet.callPublicFn(
      "user-profile",
      "update-profile",
      [
        Cl.stringUtf8(bio),
        Cl.stringAscii(website),
        Cl.stringAscii(avatar)
      ],
      wallet1
    );

    expect(result).toBeOk(Cl.bool(true));

    const { result: profile } = simnet.callReadOnlyFn(
      "user-profile",
      "get-profile",
      [Cl.principal(wallet1)],
      wallet1
    );

    expect(profile).toBeSome(
      Cl.tuple({
        bio: Cl.stringUtf8(bio),
        website: Cl.stringAscii(website),
        "avatar-url": Cl.stringAscii(avatar)
      })
    );
  });

  it("returns none for a user without a profile", () => {
    const { result } = simnet.callReadOnlyFn(
      "user-profile",
      "get-profile",
      [Cl.principal(wallet2)],
      wallet1
    );

    expect(result).toBeNone();
  });

  it("allows a user to update their profile", () => {
    const newBio = "Updated bio.";

    simnet.callPublicFn(
      "user-profile",
      "update-profile",
      [
        Cl.stringUtf8(newBio),
        Cl.stringAscii(""),
        Cl.stringAscii("")
      ],
      wallet1
    );

    const { result: profile } = simnet.callReadOnlyFn(
      "user-profile",
      "get-profile",
      [Cl.principal(wallet1)],
      wallet1
    );

    expect(profile).toBeSome(
      Cl.tuple({
        bio: Cl.stringUtf8(newBio),
        website: Cl.stringAscii(""),
        "avatar-url": Cl.stringAscii("")
      })
    );
  });
});
