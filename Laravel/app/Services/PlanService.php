<?php

namespace App\Services;

use App\Models\Candidatura;
use App\Models\Centro;
use App\Models\Convenio;
use App\Models\Empresa;
use App\Models\Vacante;
use Illuminate\Support\Carbon;

class PlanService
{
    private const LIMITES_EMPRESA = [
        'start'  => ['vacantes_activas' => 3,  'candidaturas_mes' => 40,  'evaluaciones' => false, 'usuarios' => 1],
        'growth' => ['vacantes_activas' => 12, 'candidaturas_mes' => 220, 'evaluaciones' => true,  'usuarios' => 3],
        'pro'    => ['vacantes_activas' => null, 'candidaturas_mes' => null, 'evaluaciones' => true, 'usuarios' => 10],
    ];

    private const LIMITES_CENTRO = [
        'esencial' => ['alumnos' => 120, 'convenios' => 8,  'exportacion_csv' => false, 'historial_extendido' => false],
        'plus'     => ['alumnos' => 400, 'convenios' => 30, 'exportacion_csv' => true,  'historial_extendido' => false],
        'avanzado' => ['alumnos' => null, 'convenios' => null, 'exportacion_csv' => true, 'historial_extendido' => true],
    ];

    private function isVacanteActiva(Vacante $vacante): bool
    {
        $hoy = Carbon::now()->startOfDay();
        $fechaPublicacion = $vacante->fecha_publicacion instanceof Carbon
            ? $vacante->fecha_publicacion->copy()
            : Carbon::parse($vacante->fecha_publicacion);

        return strtolower((string) $vacante->estado) !== 'cerrada'
            && $hoy->lessThan($fechaPublicacion->copy()->addDays(30)->startOfDay());
    }

    public function getLimitsEmpresa(string $plan): array
    {
        return self::LIMITES_EMPRESA[$plan] ?? self::LIMITES_EMPRESA['start'];
    }

    public function getLimitsCentro(string $plan): array
    {
        return self::LIMITES_CENTRO[$plan] ?? self::LIMITES_CENTRO['esencial'];
    }

    public function getUsoEmpresa(Empresa $empresa): array
    {
        $activas = Vacante::where('id_empresa', $empresa->id_empresa)
            ->get()
            ->filter(fn($v) => $this->isVacanteActiva($v))
            ->count();

        $inicio = Carbon::now()->startOfMonth();
        $vacanteIds = Vacante::where('id_empresa', $empresa->id_empresa)->pluck('id_vacante');
        $candidaturasMes = Candidatura::whereIn('id_vacante', $vacanteIds)
            ->where('created_at', '>=', $inicio)
            ->count();

        return ['vacantes_activas' => $activas, 'candidaturas_mes' => $candidaturasMes];
    }

    public function getUsoCentro(Centro $centro): array
    {
        return ['convenios' => Convenio::where('id_centro', $centro->id_centro)->count()];
    }

    public function canCreateVacante(Empresa $empresa): bool
    {
        $limite = $this->getLimitsEmpresa($empresa->plan ?? 'start')['vacantes_activas'];
        if ($limite === null) return true;
        return $this->getUsoEmpresa($empresa)['vacantes_activas'] < $limite;
    }

    public function canCreateCandidatura(Empresa $empresa): bool
    {
        $limite = $this->getLimitsEmpresa($empresa->plan ?? 'start')['candidaturas_mes'];
        if ($limite === null) return true;
        return $this->getUsoEmpresa($empresa)['candidaturas_mes'] < $limite;
    }

    public function canEvaluate(Empresa $empresa): bool
    {
        return $this->getLimitsEmpresa($empresa->plan ?? 'start')['evaluaciones'];
    }

    public function canCreateConvenio(Centro $centro): bool
    {
        $limite = $this->getLimitsCentro($centro->plan ?? 'esencial')['convenios'];
        if ($limite === null) return true;
        return $this->getUsoCentro($centro)['convenios'] < $limite;
    }

    public function canExportCsv(Centro $centro): bool
    {
        return $this->getLimitsCentro($centro->plan ?? 'esencial')['exportacion_csv'];
    }
}
