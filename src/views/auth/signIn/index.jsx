import React, { useMemo, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import useAxios from '../../../hooks/useAxios.jsx';
import useAuthStore from '../../../store/authStore';
import DefaultAuth from 'layouts/auth/Default';
import illustration from 'assets/img/auth/auth.png';
import { useToast } from '@chakra-ui/react';

function SignIn() {
  const navigate = useNavigate();
  const login = useAuthStore((state) => state.login);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [apiErrorDetails, setApiErrorDetails] = useState('');
  const { post, loading } = useAxios();
    const toast = useToast()

  const styles = useMemo(
    () => ({
      title: {
        color: '#1b2559',
        fontSize: '36px',
        fontWeight: 700,
        margin: 0,
      },
      subtitle: {
        color: '#718096',
        fontSize: '16px',
        margin: '10px 0 36px',
      },
      card: {
        width: '100%',
        maxWidth: '420px',
        display: 'flex',
        flexDirection: 'column',
      },
      label: {
        display: 'block',
        marginBottom: '8px',
        fontSize: '14px',
        fontWeight: 600,
        color: '#1b2559',
      },
      star: {
        color: '#422afb',
        marginLeft: '4px',
      },
      input: {
        width: '100%',
        height: '50px',
        borderRadius: '16px',
        border: '1px solid #e2e8f0',
        padding: '0 16px',
        fontSize: '14px',
        fontWeight: 500,
        outline: 'none',
        boxSizing: 'border-box',
        marginBottom: '24px',
        background: '#ffffff',
      },
      passwordWrap: {
        position: 'relative',
        marginBottom: '24px',
      },
      passwordInput: {
        width: '100%',
        height: '50px',
        borderRadius: '16px',
        border: '1px solid #e2e8f0',
        padding: '0 50px 0 16px',
        fontSize: '14px',
        fontWeight: 500,
        outline: 'none',
        boxSizing: 'border-box',
        background: '#ffffff',
      },
      eyeButton: {
        position: 'absolute',
        top: '50%',
        right: '14px',
        transform: 'translateY(-50%)',
        border: 'none',
        background: 'transparent',
        cursor: 'pointer',
        color: '#718096',
        fontSize: '13px',
        fontWeight: 600,
      },
      error: {
        color: '#e53e3e',
        fontSize: '14px',
        marginBottom: '12px',
      },
      errorBox: {
        color: '#742a2a',
        background: '#fff5f5',
        border: '1px solid #feb2b2',
        borderRadius: '12px',
        padding: '12px',
        fontSize: '12px',
        marginBottom: '16px',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
      },
      button: {
        width: '100%',
        height: '50px',
        borderRadius: '16px',
        border: 'none',
        background: loading ? '#90cdf4' : '#422afb',
        color: '#ffffff',
        fontSize: '14px',
        fontWeight: 700,
        cursor: loading ? 'not-allowed' : 'pointer',
        marginBottom: '24px',
      },
      footer: {
        color: '#2d3748',
        fontSize: '14px',
      },
      link: {
        color: '#422afb',
        fontWeight: 600,
        marginLeft: '5px',
        textDecoration: 'none',
      },
    }),
    [loading]
  );

  const handleLogin = async () => {
    if (loading) {
      return;
    }

    if (!email || !password) {
      setError('All fields are required');
      setApiErrorDetails('');
      return;
    }

    setError('');
    setApiErrorDetails('');

    try {
      const res = await post('/auth/login', { email, password, roomCode: "C703" });
      console.log(res.user.role)
      if(res.user.role!=="admin"){
        console.log('not a,fom')
        toast({
          title: 'Access Denied.',
          description: "You are not Allowed .",
          status: 'error',
          duration: 9000,
          isClosable: true,
        })
        return 
      }
       toast({
          title: 'Logged In.',
          description: "Logged In SucessFully .",
          status: 'success',
          duration: 9000,
          isClosable: true,
        })

      login({ ...res.user, _id: res.user.id }, res.token);
      navigate('/admin/activity', { replace: true });
    } catch (err) {
      const status = err.response?.status;
      const responseData = err.response?.data;
      const responseHeaders = err.response?.headers;
      const requestPayload = { email, roomCode, password };

      console.error('Login API error details:', {
        status,
        data: responseData,
        headers: responseHeaders,
        requestPayload,
      });

      setError(`Request failed with status ${status || 'unknown'}`);
      setApiErrorDetails(responseData.error ||
        JSON.stringify(
          {
            status,
            data: responseData,
            headers: responseHeaders,
            requestPayload,
          },
          null,
          2
        )
      );
    }
  };

  const handleEnterPress = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      handleLogin();
    }
  };

  return (
    <DefaultAuth illustrationBackground={illustration} image={illustration}>
      <div
        style={{
          maxWidth: '420px',
          width: '100%',
          marginTop: '14vh',
          marginBottom: '60px',
          padding: '0 25px',
          boxSizing: 'border-box',
        }}>
        <div>
          <h1 style={styles.title}>Sign In</h1>
          <p style={styles.subtitle}>Enter your credentials to sign in.</p>
        </div>

        <div style={styles.card}>
          {/* <label style={styles.label} htmlFor='roomCode'>
            Room Code<span style={styles.star}>*</span>
          </label>
          <input
            id='roomCode'
            style={styles.input}
            type='text'
            placeholder='Enter room code'
            value={roomCode}
            onChange={(event) => setRoomCode(event.target.value)}
            onKeyDown={handleEnterPress}
          /> */}

          <label style={styles.label} htmlFor='email'>
            Email<span style={styles.star}>*</span>
          </label>
          <input
            id='email'
            style={styles.input}
            type='email'
            placeholder='mail@example.com'
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            onKeyDown={handleEnterPress}
          />

          <label style={styles.label} htmlFor='password'>
            Password<span style={styles.star}>*</span>
          </label>
          <div style={styles.passwordWrap}>
            <input
              id='password'
              style={styles.passwordInput}
              type={showPassword ? 'text' : 'password'}
              placeholder='Min. 4characters'
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              onKeyDown={handleEnterPress}
            />
            <button
              type='button'
              style={styles.eyeButton}
              onClick={() => setShowPassword((prev) => !prev)}>
              {showPassword ? 'Hide' : 'Show'}
            </button>
          </div>

          {error ? <div style={styles.error}>{error}</div> : null}
          {apiErrorDetails ? <pre style={styles.errorBox}>{apiErrorDetails}</pre> : null}

          <button
            type='button'
            style={styles.button}
            onClick={handleLogin}
            disabled={loading}>
            {loading ? 'Signing In...' : 'Sign In'}
          </button>

          <div style={styles.footer}>
            Not registered yet?
            <NavLink to='/auth/sign-up' style={styles.link}>
              Create an Account
            </NavLink>
          </div>
        </div>
      </div>
    </DefaultAuth>
  );
}

export default SignIn;
