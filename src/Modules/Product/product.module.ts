import { Module } from "@nestjs/common";
import { ProductModel, ProductRepository } from "../../DB";
import { ProductController } from "./product.controller";
import { ProductService } from "./product.service";


@Module({
    exports: [],
    imports: [ProductModel],
    controllers: [ProductController],
    providers: [ProductService, ProductRepository],
})

export class ProductModule {}