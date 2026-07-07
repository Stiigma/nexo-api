import { Controller, Get, Post, Put, Patch, Delete, Body, Param, Query, Inject, UseGuards } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { SessionAuthGuard } from "../../../identity/interface/http/guards/session-auth.guard";
import { PermissionGuard } from "../../../identity/interface/http/guards/permission.guard";
import { RequirePermissions } from "../../../identity/interface/http/decorators/require-permissions.decorator";
import { Permission } from "../../../identity/domain/permission";
import { CATALOG_REPOSITORY } from "../../application/tokens";
import type { CatalogRepository } from "../../application/ports/catalog-repository";
import { SimpleCatalogService } from "../../application/simple-catalog.service";
import { ClothingTypeQueryDto } from "./dto/clothing-type-query.dto";
import { CreateClothingTypeDto } from "./dto/create-clothing-type.dto";
import { UpdateClothingTypeDto } from "./dto/update-clothing-type.dto";
import { ToggleActiveDto } from "./dto/toggle-active.dto";
import type { PaginatedResponse } from "../../../../common/pagination";
import type { ClothingTypeEntity } from "../../domain/clothing-type";

@ApiTags("Catálogos — Tipos de Ropa")
@Controller("catalogs/clothing-types")
@UseGuards(SessionAuthGuard)
export class ClothingTypesController {
  private readonly delegateKey = "clothingType";

  constructor(
    @Inject(CATALOG_REPOSITORY) private readonly catalogRepo: CatalogRepository,
    @Inject(SimpleCatalogService) private readonly simpleService: SimpleCatalogService,
  ) {}

  @Get()
  @ApiOperation({ summary: "Listar tipos de ropa (paginado, con sección)" })
  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.OperatorWorkspace)
  findAll(@Query() query: ClothingTypeQueryDto): Promise<PaginatedResponse<ClothingTypeEntity>> {
    return this.catalogRepo.findClothingTypes(query, {
      sectionId: query.sectionId,
      active: query.active,
      search: query.search,
    });
  }

  @Post()
  @ApiOperation({ summary: "Crear tipo de ropa" })
  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.AdminWorkspace)
  create(@Body() dto: CreateClothingTypeDto) {
    return this.simpleService.create(
      this.delegateKey,
      dto as unknown as Record<string, unknown>,
    );
  }

  @Put(":id")
  @ApiOperation({ summary: "Actualizar tipo de ropa" })
  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.AdminWorkspace)
  update(@Param("id") id: string, @Body() dto: UpdateClothingTypeDto) {
    return this.simpleService.update(
      this.delegateKey,
      id,
      dto as unknown as Record<string, unknown>,
    );
  }

  @Patch(":id/active")
  @ApiOperation({ summary: "Activar/desactivar tipo de ropa" })
  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.AdminWorkspace)
  toggleActive(@Param("id") id: string, @Body() dto: ToggleActiveDto) {
    return this.simpleService.toggleActive(this.delegateKey, id, dto.active);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Eliminar (soft) tipo de ropa" })
  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.AdminWorkspace)
  remove(@Param("id") id: string) {
    return this.simpleService.remove(this.delegateKey, id);
  }
}
