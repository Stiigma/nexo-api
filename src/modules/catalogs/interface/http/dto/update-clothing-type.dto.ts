import { PartialType } from "@nestjs/swagger";
import { CreateClothingTypeDto } from "./create-clothing-type.dto";

export class UpdateClothingTypeDto extends PartialType(CreateClothingTypeDto) {}
