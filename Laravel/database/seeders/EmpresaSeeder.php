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
        $empresas = [
            ['nombre' => 'ByteNova', 'cif' => 'A12345678', 'sector' => 'Tecnologia Cloud'],
            ['nombre' => 'Dataryx Technologies', 'cif' => 'B87654321', 'sector' => 'Tecnologia Data & Analytics'],
            ['nombre' => 'Infralink AI', 'cif' => 'C11223344', 'sector' => 'Tecnologia IA Aplicada'],
            ['nombre' => 'NeuroStack', 'cif' => 'D55667788', 'sector' => 'Tecnologia Plataformas IA'],
            ['nombre' => 'Nexora Systems', 'cif' => 'E99001122', 'sector' => 'Tecnologia Sistemas Empresariales'],
            ['nombre' => 'PixelForge', 'cif' => 'F33445566', 'sector' => 'Tecnologia Desarrollo Frontend'],
            ['nombre' => 'Quantum Loop', 'cif' => 'G77889900', 'sector' => 'Tecnologia Automatizacion'],
            ['nombre' => 'Synaptech', 'cif' => 'H22334455', 'sector' => 'Tecnologia Software Empresarial'],
        ];

        $usuariosEmpresa = Usuario::where('rol', 'empresa')->limit(count($empresas))->get();
        $municipios = ['Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Bilbao', 'Malaga', 'Murcia', 'Palma'];
        $direccionesTech = [
            'Parque Tecnologico Norte 11',
            'Distrito Digital 22',
            'Hub de Innovacion 35',
            'Campus Tecnologico Sur 7',
            'Parque Empresarial Tech 18',
            'Avenida Producto Digital 40',
            'Centro de Automatizacion 14',
            'Polo Software 28',
        ];

        foreach ($empresas as $index => $empresa) {
            Empresa::create([
                'id_usuario' => $usuariosEmpresa[$index]->id_usuario,
                'nombre' => $empresa['nombre'],
                'cif' => $empresa['cif'],
                'sector' => $empresa['sector'],
                'direccion' => $direccionesTech[$index],
                'municipio' => $municipios[$index],
                'telefono' => '9' . str_pad(100 + $index + 1, 8, '0', STR_PAD_LEFT),
                'email' => 'contacto@' . str_replace(' ', '', strtolower($empresa['nombre'])) . '.tech'
            ]);
        }
    }
}
