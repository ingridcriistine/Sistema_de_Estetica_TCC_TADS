package tcc.sistema_estetica.Services;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import tcc.sistema_estetica.Models.Usuario;
import tcc.sistema_estetica.Repositories.UsuarioRepository;

@Service
public class AuthService {

    private static final Logger logger
            = LoggerFactory.getLogger(AuthService.class);

    private final UsuarioRepository usuarioRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(
            UsuarioRepository usuarioRepository,
            PasswordEncoder passwordEncoder,
            JwtService jwtService
    ) {
        this.usuarioRepository = usuarioRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public String login(String email, String senha) {

    Usuario usuario = usuarioRepository.findByEmail(email)
        .orElseThrow(() ->
            new BadCredentialsException("E-mail ou senha inválidos.")
        );

    boolean senhaCorreta =
        passwordEncoder.matches(senha, usuario.getSenha());

    logger.info("Senha BCrypt validada: {}", senhaCorreta);

    if (!senhaCorreta) {
        throw new BadCredentialsException("E-mail ou senha inválidos.");
    }

    return jwtService.gerarToken(usuario.getEmail());
}
}
