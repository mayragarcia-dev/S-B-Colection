# Revisión del panel administrativo

La revisión de solo lectura comprobó los permisos del servidor y señaló tres problemas: faltaba el saldo por pedido y el total por cobrar, se podían sobrescribir ediciones recientes de pedidos y usuarios, y el reintento del mismo formulario de pago podía duplicar el abono.

La versión local muestra el importe pagado y el saldo por pedido, además de los cobros pendientes de pedidos con total conocido en el dashboard. Las ediciones de pedidos y usuarios incluyen una revisión. Cada formulario de pago usa un identificador para reconocer un reintento del mismo registro.

La prueba HTTP verificó autenticación, permisos, revocación, persistencia, rechazo de ediciones obsoletas y ausencia de duplicados de pago. La prueba en Chrome verificó el registro de un pedido, un abono y el saldo resultante. Se usó una instancia con datos temporales.
