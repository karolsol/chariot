import { UnauthorizedException } from "@nestjs/common";
import { Reflector } from "@nestjs/core";
import { JwtAuthGuard } from "./jwt-aut.guard";

describe("JwtAuthGuard", () => {
  const guard = new JwtAuthGuard({} as Reflector);

  it("turns an expired access token into an unauthorized response", () => {
    const expiredTokenError = Object.assign(new Error("jwt expired"), {
      name: "TokenExpiredError",
    });

    expect(() => guard.handleRequest(expiredTokenError, false, null)).toThrow(
      UnauthorizedException,
    );
  });

  it("keeps unexpected authentication errors visible", () => {
    const error = new Error("Unexpected authentication failure");

    expect(() => guard.handleRequest(error, false, null)).toThrow(error);
  });
});
