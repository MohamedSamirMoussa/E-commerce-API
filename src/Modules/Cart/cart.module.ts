import { Module } from "@nestjs/common";
import { CartModel, CartRepository } from "../../DB";
import { CartController } from "./cart.controller";
import { CartService } from "./cart.service";


@Module({
    exports: [ ],
    imports: [CartModel],
    controllers: [CartController],
    providers: [CartService, CartRepository],
})

export class CartModule {}