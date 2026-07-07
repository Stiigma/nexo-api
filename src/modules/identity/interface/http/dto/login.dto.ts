import { ApiProperty } from "@nestjs/swagger";

export class LoginDto {
  @ApiProperty({ example: "admin@example.invalid" })
  email!: string;

  @ApiProperty({ example: "replace-with-local-password" })
  password!: string;
}
