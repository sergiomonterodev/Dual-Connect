<?php

use App\Http\Controllers\AdminController;
use App\Http\Controllers\AlumnoController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\CentroController;
use App\Http\Controllers\EmpresaController;
use App\Http\Controllers\ExploradorController;
use Illuminate\Support\Facades\Route;

Route::post('/login', [AuthController::class, 'login']);
Route::post('/password/forgot', [AuthController::class, 'forgotPassword']);
Route::post('/password/reset', [AuthController::class, 'resetPassword']);
Route::get('/explorador/vacantes', [ExploradorController::class, 'vacantes']);
Route::get('/explorador/directorio', [ExploradorController::class, 'directorio']);
Route::get('/register/centros', [AuthController::class, 'listCentros']);
Route::post('/register/empresa', [AuthController::class, 'registerEmpresa']);
Route::post('/register/alumno', [AuthController::class, 'registerAlumno']);
Route::post('/register/centro', [AuthController::class, 'registerCentro']);
Route::get('/stats', [AuthController::class, 'stats']);

Route::middleware('auth:api')->group(function (): void {
	Route::get('/me', [AuthController::class, 'me']);
	Route::post('/refresh', [AuthController::class, 'refresh']);
	Route::post('/logout', [AuthController::class, 'logout']);

	Route::get('/alumno/dashboard', [AlumnoController::class, 'dashboard']);
	Route::patch('/alumno/perfil', [AlumnoController::class, 'updatePerfil']);
	Route::post('/alumno/perfil/cv', [AlumnoController::class, 'uploadCv']);
	Route::delete('/alumno/perfil/cv', [AlumnoController::class, 'deleteCv']);
	Route::post('/alumno/perfil/foto', [AlumnoController::class, 'uploadFoto']);
	Route::get('/alumno/notificaciones', [AlumnoController::class, 'notificaciones']);
	Route::patch('/alumno/notificaciones/leer', [AlumnoController::class, 'marcarLeidas']);
	Route::post('/empresa/perfil/foto', [EmpresaController::class, 'uploadFoto']);
	Route::post('/centro/perfil/foto', [CentroController::class, 'uploadFoto']);
	Route::get('/alumno/diario', [AlumnoController::class, 'diario']);
	Route::post('/alumno/diario', [AlumnoController::class, 'crearEntrada']);
	Route::patch('/alumno/diario/{entrada}', [AlumnoController::class, 'updateEntrada']);
	Route::delete('/alumno/diario/{entrada}', [AlumnoController::class, 'deleteEntrada']);
	Route::get('/alumno/vacantes/guardadas', [AlumnoController::class, 'vacantesGuardadas']);
	Route::post('/alumno/vacantes/{vacante}/guardar', [AlumnoController::class, 'toggleGuardarVacante']);
	Route::post('/alumno/vacantes/{vacante}/candidaturas', [AlumnoController::class, 'applyToVacancy']);
	Route::get('/centro/dashboard', [CentroController::class, 'dashboard']);
	Route::patch('/centro/perfil', [CentroController::class, 'updatePerfil']);
	Route::get('/centro/convenios', [CentroController::class, 'convenios']);
	Route::post('/centro/convenios', [CentroController::class, 'createConvenio']);
	Route::delete('/centro/convenios/{convenio}', [CentroController::class, 'deleteConvenio']);
	Route::get('/centro/empresas', [CentroController::class, 'empresasDisponibles']);
	Route::get('/centro/seguimiento', [CentroController::class, 'seguimiento']);
	Route::get('/centro/alumnos/{alumno}/diario', [CentroController::class, 'alumnoDiario']);
	Route::get('/empresa/dashboard', [EmpresaController::class, 'dashboard']);
	Route::patch('/empresa/perfil', [EmpresaController::class, 'updatePerfil']);
	Route::post('/empresa/vacantes', [EmpresaController::class, 'createVacante']);
	Route::patch('/empresa/vacantes/{vacante}', [EmpresaController::class, 'updateVacante']);
	Route::patch('/empresa/vacantes/{vacante}/cerrar', [EmpresaController::class, 'closeVacante']);
	Route::delete('/empresa/vacantes/{vacante}', [EmpresaController::class, 'deleteVacante']);
	Route::patch('/empresa/candidaturas/{candidatura}', [EmpresaController::class, 'updateCandidaturaEstado']);
	Route::post('/empresa/candidaturas/{candidatura}/evaluacion', [EmpresaController::class, 'evaluarAlumno']);

	Route::get('/empresa/plan', [EmpresaController::class, 'getPlan']);
	Route::patch('/empresa/plan', [EmpresaController::class, 'updatePlan']);
	Route::get('/centro/plan', [CentroController::class, 'getPlan']);
	Route::patch('/centro/plan', [CentroController::class, 'updatePlan']);
	Route::get('/centro/seguimiento/exportar', [CentroController::class, 'exportarSeguimiento']);

	Route::get('/admin/ciclos', [AdminController::class, 'ciclos']);
	Route::post('/admin/ciclos', [AdminController::class, 'createCiclo']);
	Route::patch('/admin/ciclos/{ciclo}', [AdminController::class, 'updateCiclo']);
});
