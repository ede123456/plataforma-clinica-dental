export { default } from "next-auth/middleware";

export const config = {
  matcher: ["/dashboard/:path*", "/pacientes/:path*", "/historial/:path*", "/odontograma/:path*", "/presupuestos/:path*", "/agenda/:path*", "/pagos/:path*", "/reportes/:path*", "/configuracion/:path*"]
};
