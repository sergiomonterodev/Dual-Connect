<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Empresa;
use App\Models\Usuario;

class EmpresaSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $usuariosEmpresa = Usuario::where('rol', 'empresa')->limit(10)->get();
        $municipios = ['Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Bilbao', 'Málaga', 'Murcia', 'Palma', 'Las Palmas', 'Alicante'];
        $sectores = ['Tecnología', 'Consultoría', 'Manufactura', 'Logística', 'Finanzas', 'Retail', 'Construcción', 'Energía', 'Telecomunicaciones', 'Sanidad'];

        $empresas = [
            ['nombre' => 'TechSolutions SL', 'cif' => 'A12345678'],
            ['nombre' => 'Consulting Pro SA', 'cif' => 'B87654321'],
            ['nombre' => 'Industrial Works SL', 'cif' => 'C11223344'],
            ['nombre' => 'Logistics Global SL', 'cif' => 'D55667788'],
            ['nombre' => 'Finance Plus SA', 'cif' => 'E99001122'],
            ['nombre' => 'Retail Express SL', 'cif' => 'F33445566'],
            ['nombre' => 'BuildCorp SA', 'cif' => 'G77889900'],
            ['nombre' => 'Energy Solutions SL', 'cif' => 'H22334455'],
            ['nombre' => 'Telecom Network SA', 'cif' => 'I66778899'],
            ['nombre' => 'HealthCare Systems SL', 'cif' => 'J11223344']
        ];

        foreach ($empresas as $index => $empresa) {
            Empresa::create([
                'id_usuario' => $usuariosEmpresa[$index]->id_usuario,
                'nombre' => $empresa['nombre'],
                'cif' => $empresa['cif'],
                'sector' => $sectores[$index],
                'direccion' => 'Calle Empresarial ' . ($index + 1),
                'municipio' => $municipios[$index],
                'telefono' => '9' . str_pad(100 + $index + 1, 8, '0', STR_PAD_LEFT),
                'email' => 'contacto' . ($index + 1) . '@empresa.com'
            ]);
        }
    }
}
