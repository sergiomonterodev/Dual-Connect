<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class Evaluacion extends Model
{
    protected $table = 'evaluaciones';
    protected $primaryKey = 'id_evaluacion';
    public $timestamps = true;
    protected $fillable = [
        'id_candidatura',
        'nota',
        'comentario',
    ];

    public function candidatura(): BelongsTo
    {
        return $this->belongsTo(Candidatura::class, 'id_candidatura', 'id_candidatura');
    }
}
