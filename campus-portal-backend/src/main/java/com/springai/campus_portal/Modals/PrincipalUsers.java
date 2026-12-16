package com.springai.campus_portal.Modals;
import org.jspecify.annotations.Nullable;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;
import java.util.Collection;
import java.util.List;
public class PrincipalUsers implements UserDetails {
    private final Users users;
    public PrincipalUsers(Users users){
        this.users = users;
    }
    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        return List.of(
                new SimpleGrantedAuthority("ROLE_"+ users.getRole().name())
        );
    }
    @Override
    public @Nullable String getPassword() {
        return users.getPassword();
    }
    @Override
    public String getUsername() {
        return users.getEmail();
    }
    @Override
    public boolean isAccountNonExpired() {
        return true;
    }
    @Override
    public boolean isAccountNonLocked() {
        return true;
    }
    @Override
    public boolean isCredentialsNonExpired() {
        return  true;
    }
    @Override
    public boolean isEnabled() {
        return true;
    }
}
