<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Centro;
use App\Models\Usuario;

class CentroSeeder extends Seeder
{
    private const TOTAL_CENTROS = 10;

    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $usuariosCentro = Usuario::where('rol', 'centro')->orderBy('id_usuario')->limit(self::TOTAL_CENTROS)->get();

        if ($usuariosCentro->count() < self::TOTAL_CENTROS) {
            throw new \RuntimeException('Se requieren al menos 10 usuarios con rol centro para ejecutar CentroSeeder.');
        }

        $municipios = ['Madrid', 'Barcelona', 'Valencia', 'Sevilla', 'Bilbao', 'Málaga', 'Murcia', 'Palma', 'Las Palmas', 'Alicante'];

        $centros = [
            ['codigo_centro' => 'MAD001', 'nombre' => 'Centro Tecnológico CodeLab Madrid', 'direccion' => 'Calle Principal 123'],
            ['codigo_centro' => 'BCN001', 'nombre' => 'Instituto de Informática Byte BCN', 'direccion' => 'Avenida Diagonal 456'],
            ['codigo_centro' => 'VAL001', 'nombre' => 'Escuela de Desarrollo FullStack Valencia', 'direccion' => 'Paseo Marítimo 789'],
            ['codigo_centro' => 'SEV001', 'nombre' => 'Centro de Sistemas y Redes Sevilla', 'direccion' => 'Calle Nueva 101'],
            ['codigo_centro' => 'BIL001', 'nombre' => 'Academia DevOps Bilbao', 'direccion' => 'Gran Vía 202'],
            ['codigo_centro' => 'MAL001', 'nombre' => 'Instituto de Ciberseguridad Málaga', 'direccion' => 'Calle Larios 303'],
            ['codigo_centro' => 'MUR001', 'nombre' => 'Centro de Datos y Software Murcia', 'direccion' => 'Calle Trapería 404'],
            ['codigo_centro' => 'PAL001', 'nombre' => 'Escuela Cloud Computing Palma', 'direccion' => 'Paseo Marítimo 505'],
            ['codigo_centro' => 'LPA001', 'nombre' => 'Instituto IA y Big Data Las Palmas', 'direccion' => 'Avenida Vegueta 606'],
            ['codigo_centro' => 'ALI001', 'nombre' => 'Colegio de Programación Alicante', 'direccion' => 'Calle Óscar Esplá 707']
        ];

        foreach ($centros as $index => $centro) {
            Centro::updateOrCreate([
                'id_usuario' => $usuariosCentro[$index]->id_usuario,
            ], [
                'codigo_centro' => $centro['codigo_centro'],
                'nombre' => $centro['nombre'],
                'direccion' => $centro['direccion'],
                'municipio' => $municipios[$index],
                'telefono' => '9' . str_pad($index + 1, 8, '0', STR_PAD_LEFT),
                'email' => 'info' . ($index + 1) . '@centro.com',
                'foto_url' => 'imagenes/centros/Centro' . str_pad((string) ($index + 1), 2, '0', STR_PAD_LEFT) . '.png',
            ]);
        }
    }
}
