<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Vacante extends Model
{
    protected $table = 'vacantes';
    protected $primaryKey = 'id_vacante';
    public $timestamps = true;
    protected $fillable = [
        'id_empresa',
        'id_ciclo',
        'curso_objetivo',
        'titulo',
        'sector_empresa',
        'centros_colaboradores',
        'descripcion',
        'modulos_relacionados',
        'competencias',
        'tareas_principales',
        'herramientas',
        'objetivos_formativos',
        'requisitos_tecnicos',
        'requisitos_personales',
        'requisitos_adicionales',
        'modalidad',
        'modalidad_detalle',
        'dias_presenciales',
        'lugar_practicas',
        'permite_remoto_municipio',
        'municipio',
        'num_plazas',
        'fecha_publicacion',
        'estado'
    ];

    protected $casts = [
        'fecha_publicacion' => 'date',
        'permite_remoto_municipio' => 'boolean',
    ];

    /**
     * Relación: Una Vacante pertenece a una Empresa (N:1)
     */
    public function empresa(): BelongsTo
    {
        return $this->belongsTo(Empresa::class, 'id_empresa', 'id_empresa');
    }

    /**
     * Relación: Una Vacante corresponde a un Ciclo (N:1)
     */
    public function ciclo(): BelongsTo
    {
        return $this->belongsTo(Ciclo::class, 'id_ciclo', 'id_ciclo');
    }

    /**
     * Relación: Una Vacante recibe muchas Candidaturas (1:N)
     */
    public function candidaturas(): HasMany
    {
        return $this->hasMany(Candidatura::class, 'id_vacante', 'id_vacante');
    }
}
