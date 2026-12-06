import { getRepositoryToken } from "@nestjs/typeorm";
import { Test, TestingModule } from "@nestjs/testing";
import { Repository } from "typeorm";
import { vi, Mocked } from "vitest";
import { AuthService } from "./auth.service";
import { RefreshToken } from "./refresh-token.entity";
import { UserService } from "../user/user.service";
import { JwtService } from "@nestjs/jwt";
import { PasswordHashingService } from "../common/password-hashing.service";

describe("AuthService", () => {
  let service: AuthService;
  let refreshTokenRepository: Mocked<Repository<RefreshToken>>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UserService, useValue: {} },
        { provide: JwtService, useValue: {} },
        { provide: PasswordHashingService, useValue: {} },
        {
          provide: getRepositoryToken(RefreshToken),
          useValue: { delete: vi.fn() },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
    refreshTokenRepository = module.get(getRepositoryToken(RefreshToken));
  });

  it("does not delete a refresh token when none was provided", async () => {
    await service.logout();

    expect(refreshTokenRepository.delete).not.toHaveBeenCalled();
  });
});
