'use strict';

// Configuração padrão embutida no instalador.
// Preencha `url` e `key` com os dados do seu projeto Supabase antes de rodar
// `npm run dist:win`. Assim a cliente não precisa criar nenhum arquivo.
//
// O arquivo %LOCALAPPDATA%\SistemaEstetica\backup-config.json, se existir,
// continua tendo prioridade sobre estes valores.
//
// backupOnStartup = false evita enviar um dump logo ao abrir o app.
// O backup periódico e o backup ao fechar continuam ativos.
module.exports = {
  url: 'https://odmepvqiesfebqlrklwb.supabase.co',
  bucket: 'backups',
  key: 'sb_publishable_lQwa6QTsvUsP7RzYC-t8pg_P3lW6mKj',
  intervalMinutes: 60,
  retention: 5,
  backupOnStartup: false
};
