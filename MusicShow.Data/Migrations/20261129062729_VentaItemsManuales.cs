using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace MusicShow.Data.Migrations
{
    /// <inheritdoc />
    public partial class VentaItemsManuales : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.AlterColumn<int>(
                name: "InstrumentoId",
                table: "DetallesVenta",
                type: "INTEGER",
                nullable: true,
                oldClrType: typeof(int),
                oldType: "INTEGER");

            migrationBuilder.AddColumn<decimal>(
                name: "Subtotal",
                table: "DetallesVenta",
                type: "TEXT",
                nullable: false,
                defaultValue: 0m);
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropColumn(
                name: "Subtotal",
                table: "DetallesVenta");

            migrationBuilder.AlterColumn<int>(
                name: "InstrumentoId",
                table: "DetallesVenta",
                type: "INTEGER",
                nullable: false,
                defaultValue: 0,
                oldClrType: typeof(int),
                oldType: "INTEGER",
                oldNullable: true);
        }
    }
}
