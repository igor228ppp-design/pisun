<?php
// Removed acquiring module. Never mark old payments paid from callback parameters.
http_response_code(410);header('Content-Type: text/plain; charset=utf-8');header('Cache-Control: no-store');echo 'Онлайн-оплата на сайте больше не используется. По ранее проведённым платежам свяжитесь с магазином. Повторно не оплачивайте.';
