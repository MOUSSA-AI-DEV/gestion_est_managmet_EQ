<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\EquipmentController;
use App\Http\Controllers\Api\ControlPlanController;
use App\Http\Controllers\Api\ControlController;
use App\Http\Controllers\Api\NotificationController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\UserController;

Route::post('/login', [AuthController::class, 'login']);

Route::get('/user', function (Request $request) {
    return $request->user()->load('role');
})->middleware('auth:sanctum');

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/logout', [AuthController::class, 'logout']);
    // Admin & Planner
    Route::middleware('role:admin|planner')->group(function () {
        Route::apiResource('equipments', EquipmentController::class)->parameters(['equipments' => 'equipment']);
        Route::apiResource('users', UserController::class);
        Route::get('users-roles', [UserController::class, 'roles']);
        Route::post('control-plans/generate', [ControlPlanController::class, 'generatePlans']);
        Route::get('dashboard', [DashboardController::class, 'index']);
        Route::get('technicians', function() {
            return \App\Models\User::whereHas('role', function($q) {
                $q->whereIn('name', ['Technicien', 'technician', 'technicien', 'Technician']);
            })->get(['id', 'name']);
        });
        Route::get('families', function() {
            return \App\Models\Family::all(['id', 'name']);
        });
    });
    
    // Planner, Technician & Admin
    Route::middleware('role:admin|planner|technician')->group(function () {
        Route::apiResource('control-plans', ControlPlanController::class)->except(['store']);
        Route::post('control-plans', [ControlPlanController::class, 'store'])->middleware('role:admin|planner'); // Manuel creation usually by planner
    });

    // Technician, Planner & Admin
    Route::middleware('role:admin|technician|planner')->group(function () {
        Route::apiResource('controls', ControlController::class)->only(['index', 'store']);
        Route::post('controls/{control}/validate', [ControlController::class, 'validate']);
    });
    
    // All authenticated users
    Route::apiResource('notifications', NotificationController::class)->only(['index']);
    Route::post('notifications/{id}/read', [NotificationController::class, 'markAsRead']);
    Route::post('notifications/read-all', [NotificationController::class, 'markAllAsRead']);
});
