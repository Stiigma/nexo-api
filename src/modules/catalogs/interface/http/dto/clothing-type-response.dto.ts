import { ApiProperty, ApiPropertyOptional } from "@nestjs/swagger";

export class ClothingSectionDto {
  @ApiProperty() id!: string;
  @ApiProperty() nameEn!: string;
  @ApiProperty() nameEs!: string;
}

export class ClothingTypeDto {
  @ApiProperty() id!: string;
  @ApiProperty() nameEn!: string;
  @ApiProperty() nameEs!: string;
  @ApiProperty() displayOrder!: number;
  @ApiProperty() active!: boolean;
  @ApiPropertyOptional() metadata?: Record<string, unknown>;
  @ApiProperty() sectionId!: string;
  @ApiProperty({ type: ClothingSectionDto }) section?: ClothingSectionDto;
  @ApiProperty() createdAt!: Date;
  @ApiProperty() updatedAt!: Date;
}
