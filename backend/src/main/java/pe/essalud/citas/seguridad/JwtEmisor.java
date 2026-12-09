package pe.essalud.citas.seguridad;

import java.time.Instant;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.temporal.ChronoUnit;
import java.util.HashMap;
import java.util.Map;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.stereotype.Component;
import pe.essalud.citas.modelo.Usuario;

/** Emite tokens JWT firmados (HS256) con la identidad y el rol del usuario. */
@Component
public class JwtEmisor {

    public record TokenEmitido(String token, LocalDateTime expiraEn) {
    }

    private final JwtEncoder encoder;
    private final long minutosExpiracion;

    public JwtEmisor(JwtEncoder encoder, @Value("${app.jwt.expiration-minutes}") long minutosExpiracion) {
        this.encoder = encoder;
        this.minutosExpiracion = minutosExpiracion;
    }

    public TokenEmitido emitir(Usuario usuario) {
        Instant ahora = Instant.now().truncatedTo(ChronoUnit.SECONDS);
        Instant expira = ahora.plus(minutosExpiracion, ChronoUnit.MINUTES);
        Map<String, Object> claims = new HashMap<>();
        claims.put("uid", usuario.getIdUsuario());
        claims.put("rol", usuario.getRol().name());
        if (usuario.getAsegurado() != null) {
            claims.put("idAsegurado", usuario.getAsegurado().getIdAsegurado());
        }
        if (usuario.getMedico() != null) {
            claims.put("idMedico", usuario.getMedico().getIdMedico());
        }
        JwtClaimsSet set = JwtClaimsSet.builder().subject(usuario.getUsername()).issuedAt(ahora).expiresAt(expira)
                .claims(c -> c.putAll(claims)).build();
        String token = encoder.encode(JwtEncoderParameters.from(JwsHeader.with(MacAlgorithm.HS256).build(), set))
                .getTokenValue();
        return new TokenEmitido(token, LocalDateTime.ofInstant(expira, ZoneId.systemDefault()));
    }
}
