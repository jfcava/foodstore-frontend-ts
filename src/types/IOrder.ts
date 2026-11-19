import type { EstadoPedido, FormaPago } from "./enums";

export interface IOrderDetail {
    idProducto: number;
    cantidad: number;
    subtotal: number;
}

export interface IOrder {
    id: number;
    fecha: string;
    estado: EstadoPedido;
    total: number;
    formaPago: FormaPago;
    idUsuario: number;
    detalles: IOrderDetail[];
    telefono?: string;
    direccion?: string;
    notas?: string;
}