<?php

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class ControlValidated extends Notification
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
        $validatorName = $this->control->validatedBy->name ?? 'Validateur';

        return [
            'title'      => 'Contrôle validé',
            'message'    => "Votre rapport de contrôle pour l'équipement « {$equipmentName} » a été validé par {$validatorName}.",
            'control_id' => $this->control->id,
        ];
    }
}
