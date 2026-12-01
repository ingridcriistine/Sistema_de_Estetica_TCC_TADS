package tcc.sistema_estetica.Config;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import tcc.sistema_estetica.Models.Usuario;
import tcc.sistema_estetica.Repositories.UsuarioRepository;

@Component
public class AdminUserInitializer implements CommandLineRunner {

    private static final Logger logger
            = LoggerFactory.getLogger(AdminUserInitializer.class);

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final Environment environment;

    public AdminUserInitializer(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            Environment environment
    ) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.environment = environment;
    }

    @Override
    public void run(String... args) {

        if (usuarioRepository.count() > 0) {
            logger.info("Usuário já cadastrado. Inicialização ignorada.");
            return;
        }

        String nome = environment.getProperty("BIOCRIS_ADMIN_NAME");
        String email = environment.getProperty("BIOCRIS_ADMIN_EMAIL");
        String senha = environment.getProperty("BIOCRIS_ADMIN_PASSWORD");

        if (nome == null || nome.isBlank()
                || email == null || email.isBlank()
                || senha == null || senha.isBlank()) {

            logger.warn(
                    "Administrador não cadastrado. Configure as variáveis de ambiente."
            );
            return;
        }

        Usuario usuario = new Usuario(
                nome.trim(),
                email.trim(),
                passwordEncoder.encode(senha)
        );

        usuarioRepository.save(usuario);

        logger.info("Usuário administrador inicial criado com sucesso.");
    }
}
