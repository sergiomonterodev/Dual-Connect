<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Centro;
use App\Models\Usuario;

class CentroSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $usuariosCentro = Usuario::where('rol', 'centro')->limit(10)->get();
        $municipios = ['Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Bilbao', 'Málaga', 'Murcia', 'Palma', 'Las Palmas', 'Alicante'];

        $centros = [
            ['codigo_centro' => 'MAD001', 'nombre' => 'Centro Educativo Internacional Madrid', 'direccion' => 'Calle Principal 123'],
            ['codigo_centro' => 'BCN001', 'nombre' => 'Instituto Técnico Barcelona', 'direccion' => 'Avenida Diagonal 456'],
            ['codigo_centro' => 'VAL001', 'nombre' => 'Escuela Profesional Valencia', 'direccion' => 'Paseo Marítimo 789'],
            ['codigo_centro' => 'SEV001', 'nombre' => 'Colegio Técnico Sevilla', 'direccion' => 'Calle Nueva 101'],
            ['codigo_centro' => 'BIL001', 'nombre' => 'Academia Profesional Bilbao', 'direccion' => 'Gran Vía 202'],
            ['codigo_centro' => 'MAL001', 'nombre' => 'Instituto de Formación Málaga', 'direccion' => 'Calle Larios 303'],
            ['codigo_centro' => 'MUR001', 'nombre' => 'Centro de Estudios Murcia', 'direccion' => 'Calle Trapería 404'],
            ['codigo_centro' => 'PAL001', 'nombre' => 'Escuela de Negocios Palma', 'direccion' => 'Paseo Marítimo 505'],
            ['codigo_centro' => 'LPA001', 'nombre' => 'Instituto Las Palmas', 'direccion' => 'Avenida Vegueta 606'],
            ['codigo_centro' => 'ALI001', 'nombre' => 'Colegio Alicante', 'direccion' => 'Calle Óscar Esplá 707']
        ];

        foreach ($centros as $index => $centro) {
            Centro::create([
                'id_usuario' => $usuariosCentro[$index]->id_usuario,
                'codigo_centro' => $centro['codigo_centro'],
                'nombre' => $centro['nombre'],
                'direccion' => $centro['direccion'],
                'municipio' => $municipios[$index],
                'telefono' => '9' . str_pad($index + 1, 8, '0', STR_PAD_LEFT),
                'email' => 'info' . ($index + 1) . '@centro.com'
            ]);
        }
    }
}
