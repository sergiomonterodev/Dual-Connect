<?php

namespace Database\Seeders;

use App\Models\Notificacion;
use App\Models\Usuario;
use Illuminate\Database\Seeder;
use Illuminate\Support\Carbon;

class NotificacionSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $faker = fake('es_ES');

        $empresas = Usuario::query()
            ->where('rol', 'empresa')
            ->pluck('nombre')
            ->values()
            ->all();

        $empresaFallback = 'una empresa colaboradora';
        $alumnos = Usuario::query()
            ->where('rol', 'alumno')
            ->orderBy('id_usuario')
            ->get();

        foreach ($alumnos as $alumno) {
            // Keep seeding deterministic per run: replace previous notifications for this user.
            Notificacion::where('id_usuario', $alumno->id_usuario)->delete();

            $totalNotificaciones = random_int(4, 10);
            $createdAt = Carbon::now()->subDays(20);

            for ($i = 0; $i < $totalNotificaciones; $i++) {
                $empresa = $empresas !== [] ? $empresas[array_rand($empresas)] : $empresaFallback;
                $mensaje = $this->buildMensaje($empresa, random_int(1, 100));
                $momento = (clone $createdAt)->addDays($i)->addHours(random_int(1, 10));

                Notificacion::create([
                    'id_usuario' => $alumno->id_usuario,
                    'mensaje' => $mensaje,
                    'leida' => $faker->boolean(65),
                    'created_at' => $momento,
                    'updated_at' => $momento,
                ]);
            }
        }
    }

    private function buildMensaje(string $empresa, int $pick): string
    {
        if ($pick <= 40) {
            return "Te has inscrito en una vacante de {$empresa}.";
        }

        if ($pick <= 75) {
            return "Tu candidatura en {$empresa} ha sido aceptada.";
        }

        return "Tu candidatura en {$empresa} ha sido rechazada.";
    }
}
