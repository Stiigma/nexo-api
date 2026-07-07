import { Controller, Get, Post, Put, Patch, Delete, Body, Param, Query, UseGuards, Inject } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { SessionAuthGuard } from "../../../../identity/interface/http/guards/session-auth.guard";
import { PermissionGuard } from "../../../../identity/interface/http/guards/permission.guard";
import { RequirePermissions } from "../../../../identity/interface/http/decorators/require-permissions.decorator";
import { Permission } from "../../../../identity/domain/permission";
import { SimpleCatalogService } from "../../../application/simple-catalog.service";
import { CatalogQueryDto } from "../dto/catalog-query.dto";
import { CreateColorDto } from "../dto/create-color.dto";
import { UpdateColorDto } from "../dto/update-color.dto";
import { ToggleActiveDto } from "../dto/toggle-active.dto";

@ApiTags("Catálogos — Colores")
@Controller("catalogs/colors")
@UseGuards(SessionAuthGuard)
export class ColorsController {
  private readonly delegateKey = "color";
  private readonly searchFields = ["name", "hex"];

  constructor(@Inject(SimpleCatalogService) private readonly service: SimpleCatalogService) {}

  @Get()
  @ApiOperation({ summary: "Listar colores (paginado)" })
  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.OperatorWorkspace)
  findAll(@Query() query: CatalogQueryDto) {
    return this.service.findAll(this.delegateKey, this.searchFields, query);
  }

  @Post()
  @ApiOperation({ summary: "Crear color" })
  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.AdminWorkspace)
  create(@Body() dto: CreateColorDto) {
    return this.service.create(this.delegateKey, dto as unknown as Record<string, unknown>);
  }

  @Put(":id")
  @ApiOperation({ summary: "Actualizar color" })
  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.AdminWorkspace)
  update(@Param("id") id: string, @Body() dto: UpdateColorDto) {
    return this.service.update(this.delegateKey, id, dto as unknown as Record<string, unknown>);
  }

  @Patch(":id/active")
  @ApiOperation({ summary: "Activar/desactivar color" })
  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.AdminWorkspace)
  toggleActive(@Param("id") id: string, @Body() dto: ToggleActiveDto) {
    return this.service.toggleActive(this.delegateKey, id, dto.active);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Eliminar (soft) color" })
  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.AdminWorkspace)
  remove(@Param("id") id: string) {
    return this.service.remove(this.delegateKey, id);
  }
}
