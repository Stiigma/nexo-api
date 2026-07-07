import { IsBoolean } from "class-validator";
import { ApiProperty } from "@nestjs/swagger";

/** DTO para toggle active/inactive. */
export class ToggleActiveDto {
  @ApiProperty({ description: "Nuevo estado activo" })
  @IsBoolean()
  active!: boolean;
}
