import { Controller, Get, Post, Put, Patch, Delete, Body, Param, Query, UseGuards, Inject } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { SessionAuthGuard } from "../../../../identity/interface/http/guards/session-auth.guard";
import { PermissionGuard } from "../../../../identity/interface/http/guards/permission.guard";
import { RequirePermissions } from "../../../../identity/interface/http/decorators/require-permissions.decorator";
import { Permission } from "../../../../identity/domain/permission";
import { SimpleCatalogService } from "../../../application/simple-catalog.service";
import { CatalogQueryDto } from "../dto/catalog-query.dto";
import { CreateSimpleCatalogDto } from "../dto/create-simple-catalog.dto";
import { UpdateSimpleCatalogDto } from "../dto/update-simple-catalog.dto";
import { ToggleActiveDto } from "../dto/toggle-active.dto";

export interface SimpleCatalogControllerOptions {
  path: string; // ruta: "catalogs/brands"
  delegateKey: string; // modelo Prisma: "brand"
  searchFields: string[]; // campos de búsqueda ILIKE: ["name"]
  apiTag: string; // "Catálogos — Marcas"
}

/**
 * Factory que crea un controller NestJS con CRUD completo para una entidad
 * de catálogo simple. Las mutaciones son Admin-only; la lectura es
 * Admin+Operator.
 */
export function createSimpleCatalogController(opts: SimpleCatalogControllerOptions) {
  @ApiTags(opts.apiTag)
  @Controller(`catalogs/${opts.path}`)
  @UseGuards(SessionAuthGuard)
  class GenericCatalogController {
    constructor(@Inject(SimpleCatalogService) readonly service: SimpleCatalogService) {}

    @Get()
    @ApiOperation({ summary: `Listar ${opts.path} (paginado)` })
    @ApiBearerAuth()
    @UseGuards(PermissionGuard)
    @RequirePermissions(Permission.OperatorWorkspace)
    findAll(@Query() query: CatalogQueryDto) {
      return this.service.findAll(opts.delegateKey, opts.searchFields, query);
    }

    @Post()
    @ApiOperation({ summary: `Crear ${opts.path}` })
    @ApiBearerAuth()
    @UseGuards(PermissionGuard)
    @RequirePermissions(Permission.AdminWorkspace)
    create(@Body() dto: CreateSimpleCatalogDto) {
      return this.service.create(opts.delegateKey, dto as unknown as Record<string, unknown>);
    }

    @Put(":id")
    @ApiOperation({ summary: `Actualizar ${opts.path}` })
    @ApiBearerAuth()
    @UseGuards(PermissionGuard)
    @RequirePermissions(Permission.AdminWorkspace)
    update(@Param("id") id: string, @Body() dto: UpdateSimpleCatalogDto) {
      return this.service.update(
        opts.delegateKey,
        id,
        dto as unknown as Record<string, unknown>,
      );
    }

    @Patch(":id/active")
    @ApiOperation({ summary: `Activar/desactivar ${opts.path}` })
    @ApiBearerAuth()
    @UseGuards(PermissionGuard)
    @RequirePermissions(Permission.AdminWorkspace)
    toggleActive(@Param("id") id: string, @Body() dto: ToggleActiveDto) {
      return this.service.toggleActive(opts.delegateKey, id, dto.active);
    }

    @Delete(":id")
    @ApiOperation({ summary: `Eliminar (soft) ${opts.path}` })
    @ApiBearerAuth()
    @UseGuards(PermissionGuard)
    @RequirePermissions(Permission.AdminWorkspace)
    remove(@Param("id") id: string) {
      return this.service.remove(opts.delegateKey, id);
    }
  }

  return GenericCatalogController;
}

// ── Instancias concretas para las 7 entidades simples ──

export const BrandsController = createSimpleCatalogController({
  path: "brands",
  delegateKey: "brand",
  searchFields: ["name"],
  apiTag: "Catálogos — Marcas",
});

export const CategoriesController = createSimpleCatalogController({
  path: "categories",
  delegateKey: "category",
  searchFields: ["name"],
  apiTag: "Catálogos — Categorías",
});

export const SizesController = createSimpleCatalogController({
  path: "sizes",
  delegateKey: "size",
  searchFields: ["name"],
  apiTag: "Catálogos — Tallas",
});

export const ConditionsController = createSimpleCatalogController({
  path: "conditions",
  delegateKey: "condition",
  searchFields: ["name"],
  apiTag: "Catálogos — Condiciones",
});

export const PaymentMethodsController = createSimpleCatalogController({
  path: "payment-methods",
  delegateKey: "paymentMethod",
  searchFields: ["name"],
  apiTag: "Catálogos — Métodos de Pago",
});

export const ExpenseTypesController = createSimpleCatalogController({
  path: "expense-types",
  delegateKey: "expenseType",
  searchFields: ["name"],
  apiTag: "Catálogos — Tipos de Gasto",
});

export const DifferenceReasonsController = createSimpleCatalogController({
  path: "difference-reasons",
  delegateKey: "differenceReason",
  searchFields: ["name"],
  apiTag: "Catálogos — Motivos de Diferencia",
});
