<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\ControlPlan;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Notifications\PlanAssigned;
use App\Services\PlanGeneratorService;

class ControlPlanController extends Controller {
     // /api/control-plans?status=pending&technician_id=me
    public function index(Request $request) {
        $query = ControlPlan::with(['equipment.family', 'technician'])->latest();
        
        $user = auth()->user();
        $roleName = strtolower($user->role->name ?? '');
        
        // If the authenticated user is a technician, always restrict to their own plans
        if (in_array($roleName, ['technician', 'technicien'])) {
            $query->where('technician_id', $user->id);
        } elseif ($request->technician_id === 'me') {
            // Explicit filter for other roles (admin/planner browsing as a technician)
            $query->where('technician_id', $user->id);
        }
        
        return $query->filter($request->only(['status', 'priority']))->paginate(20);
    }
    public function store(Request $request) { // Manuel
        $validator = Validator::make($request->all(), [
            'equipment_id' => 'required|exists:equipments,id',
            'planned_date' => 'required|date',
            'technician_id' => 'nullable|exists:users,id',
        ]);
        if ($validator->fails()) return response()->json($validator->errors(), 422);
        $plan = ControlPlan::create(array_merge($request->all(), ['status' => 'pending']));
        if ($plan->technician) {
            $plan->technician->notify(new PlanAssigned($plan)); // Notif
        }
        return response()->json($plan, 201);
    }
    public function update(Request $request, ControlPlan $plan) { // Affectation/status
        if ($request->technician_id && $plan->status !== 'pending') 
            return response()->json(['error' => 'Cannot assign'], 422);
        $plan->update($request->all());
        if (isset($request->technician_id) && $plan->technician) {
            $plan->technician->notify(new PlanAssigned($plan));
        }
        return $plan;
    }
    public function generatePlans() { 
        // POST /api/control-plans/generate (cron-like)
        $count = app(PlanGeneratorService::class)->generateUpcoming(); // Service
        return response()->json(['generated' => $count]);
    }
}
