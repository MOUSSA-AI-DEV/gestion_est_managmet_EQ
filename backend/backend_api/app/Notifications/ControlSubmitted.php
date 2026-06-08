<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class ControlSubmitted extends Notification
{
    use Queueable;

    protected $control;

    public function __construct($control)
    {
        $this->control = $control;
    }

    public function via(object $notifiable): array
    {
        return ['database'];
    }

    public function toArray(object $notifiable): array
    {
        $equipmentName = $this->control->equipment->name ?? 'Équipement';
        $technicianName = $this->control->technician->name ?? 'Technicien';
        $status = $this->control->status === 'conforme' ? '✅ Conforme' : '❌ Non conforme';

        return [
            'title'      => 'Rapport de contrôle soumis',
            'message'    => "{$technicianName} a soumis un rapport ({$status}) pour l'équipement: {$equipmentName}.",
            'control_id' => $this->control->id,
            'plan_id'    => $this->control->control_plan_id ?? null,
            'status'     => $this->control->status,
        ];
    }
}
