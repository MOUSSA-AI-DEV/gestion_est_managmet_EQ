<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Control;
use App\Models\ControlPlan;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use App\Services\PlanGeneratorService;
use App\Notifications\ControlSubmitted;
use App\Notifications\ControlValidated;

class ControlController extends Controller {
    public function index(Request $request) {
        $query = Control::with(['equipment', 'technician', 'validatedBy']);
        $roleName = strtolower(auth()->user()->role->name ?? '');
        if (in_array($roleName, ['technician', 'technicien'])) {
            $query->where('technician_id', auth()->id());
        }
        return $query->latest()->paginate(15);
    }

    public function store(Request $request) { // Depuis plan
        $validator = Validator::make($request->all(), [
            'control_plan_id' => 'required|exists:control_plans,id',
            'report'          => 'required|string',
            'status'          => 'required|in:conforme,non_conforme',
        ]);
        if ($validator->fails()) return response()->json($validator->errors(), 422);

        $plan = ControlPlan::findOrFail($request->control_plan_id);
        if (!in_array($plan->status, ['pending', 'in_progress']))
            return response()->json(['error' => 'Invalid status. Plan must be pending or in_progress.'], 422);
        if ($plan->status === 'pending') $plan->update(['status' => 'in_progress']);

        $control = Control::create(array_merge($request->all(), [
            'equipment_id'  => $plan->equipment_id,
            'technician_id' => auth()->id(),
            'date'          => now()->format('Y-m-d'),
        ]));

        $plan->update(['status' => 'done']);
        $plan->equipment->update(['last_control_date' => $control->date]);
        app(PlanGeneratorService::class)->generateNext($plan->equipment);

        // Notify all admins and planners that a control was submitted
        $control->load(['equipment', 'technician']);
        $recipients = User::whereHas('role', function ($q) {
            $q->whereIn('name', ['admin', 'planner', 'planificateur']);
        })->get();

        foreach ($recipients as $recipient) {
            $recipient->notify(new ControlSubmitted($control));
        }

        return response()->json($control, 201);
    }

    public function validate(Request $request, Control $control) {
        $control->update(['validated_by' => auth()->id()]);
        $control->load(['equipment', 'validatedBy']);

        // Notify the technician their report was validated
        if ($control->technician) {
            $control->technician->notify(new ControlValidated($control));
        }

        return $control;
    }
}
