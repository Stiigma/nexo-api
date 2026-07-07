import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Inject } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { SessionAuthGuard } from "../../../identity/interface/http/guards/session-auth.guard";
import { PermissionGuard } from "../../../identity/interface/http/guards/permission.guard";
import { RequirePermissions } from "../../../identity/interface/http/decorators/require-permissions.decorator";
import { Permission } from "../../../identity/domain/permission";
import { ItemService } from "../../application/item.service";
import { PrismaService } from "../../../../common/prisma/prisma.service";
import { CreateItemDto } from "./dto/create-item.dto";
import { UpdateItemDto } from "./dto/update-item.dto";
import { ItemQueryDto } from "./dto/item-query.dto";

@ApiTags("Inventory — Items")
@Controller("inventory/items")
@UseGuards(SessionAuthGuard)
export class ItemsController {
  constructor(
    @Inject(ItemService) private readonly service: ItemService,
    @Inject(PrismaService) private readonly prisma: PrismaService,
  ) {}

  @Get()
  @ApiOperation({ summary: "Listar items (paginado, con filtros)" })
  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.OperatorWorkspace)
  findAll(@Query() query: ItemQueryDto) {
    return this.service.findByFilters(query, {
      brandId: query.brandId,
      categoryId: query.categoryId,
      conditionId: query.conditionId,
      sizeId: query.sizeId,
      colorId: query.colorId,
      status: query.status,
      purchaseId: query.purchaseId,
    });
  }

  @Get("stats")
  @ApiOperation({ summary: "Dashboard stats del inventario" })
  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.OperatorWorkspace)
  async getStats() {
    const [totalItems, costAgg, valueAgg, statusBreakdown] = await Promise.all([
      this.prisma.item.count(),
      this.prisma.item.aggregate({
        _sum: { costAmount: true },
        where: { costCurrency: "USD" },
      }),
      this.prisma.item.aggregate({
        _sum: { targetPriceMxn: true },
      }),
      this.prisma.item.groupBy({
        by: ["status"],
        _count: { id: true },
      }),
    ]);

    const totalCostUSD = Number(costAgg._sum.costAmount ?? 0);
    const totalValueMXN = Number(valueAgg._sum.targetPriceMxn ?? 0);
    const avgMargin = totalCostUSD > 0 ? totalValueMXN / totalCostUSD : 0;

    return {
      totalItems,
      totalCostUSD,
      totalValueMXN,
      avgMargin: Math.round(avgMargin * 10) / 10,
      statusBreakdown: statusBreakdown.map((s) => ({
        status: s.status,
        count: s._count.id,
      })),
    };
  }

  @Get(":id")
  @ApiOperation({ summary: "Obtener item por ID" })
  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.OperatorWorkspace)
  findById(@Param("id") id: string) {
    return this.service.findById(id);
  }

  @Post()
  @ApiOperation({ summary: "Crear item" })
  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.AdminWorkspace)
  create(@Body() dto: CreateItemDto) {
    return this.service.create(dto as any);
  }

  @Put(":id")
  @ApiOperation({ summary: "Actualizar item" })
  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.AdminWorkspace)
  update(@Param("id") id: string, @Body() dto: UpdateItemDto) {
    return this.service.update(id, dto as any);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Eliminar item" })
  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.AdminWorkspace)
  remove(@Param("id") id: string) {
    return this.service.remove(id);
  }
}
