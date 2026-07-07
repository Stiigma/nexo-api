import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards, Inject } from "@nestjs/common";
import { ApiBearerAuth, ApiOperation, ApiTags } from "@nestjs/swagger";
import { SessionAuthGuard } from "../../../identity/interface/http/guards/session-auth.guard";
import { PermissionGuard } from "../../../identity/interface/http/guards/permission.guard";
import { RequirePermissions } from "../../../identity/interface/http/decorators/require-permissions.decorator";
import { Permission } from "../../../identity/domain/permission";
import { ItemService } from "../../application/item.service";
import { PaginatedQueryDto } from "../../../../common/pagination";
import { CreatePurchaseDto } from "./dto/create-purchase.dto";
import { UpdatePurchaseDto } from "./dto/update-purchase.dto";

@ApiTags("Inventory — Purchases")
@Controller("inventory/purchases")
@UseGuards(SessionAuthGuard)
export class PurchasesController {
  constructor(@Inject(ItemService) private readonly service: ItemService) {}

  @Get()
  @ApiOperation({ summary: "Listar purchases (paginado)" })
  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.OperatorWorkspace)
  findAll(@Query() query: PaginatedQueryDto) {
    return this.service.findPurchases(query);
  }

  @Get(":id")
  @ApiOperation({ summary: "Obtener purchase por ID" })
  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.OperatorWorkspace)
  findById(@Param("id") id: string) {
    return this.service.findPurchaseById(id);
  }

  @Get(":id/items")
  @ApiOperation({ summary: "Listar items de un purchase" })
  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.OperatorWorkspace)
  findItems(@Param("id") id: string, @Query() query: PaginatedQueryDto) {
    return this.service.findItemsByPurchase(id, query);
  }

  @Post()
  @ApiOperation({ summary: "Crear purchase" })
  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.AdminWorkspace)
  create(@Body() dto: CreatePurchaseDto) {
    return this.service.createPurchase(dto as any);
  }

  @Put(":id")
  @ApiOperation({ summary: "Actualizar purchase" })
  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.AdminWorkspace)
  update(@Param("id") id: string, @Body() dto: UpdatePurchaseDto) {
    return this.service.updatePurchase(id, dto as any);
  }

  @Delete(":id")
  @ApiOperation({ summary: "Eliminar purchase" })
  @ApiBearerAuth()
  @UseGuards(PermissionGuard)
  @RequirePermissions(Permission.AdminWorkspace)
  remove(@Param("id") id: string) {
    return this.service.removePurchase(id);
  }
}
