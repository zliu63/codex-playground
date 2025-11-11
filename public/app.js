(() => {
  'use strict';

  const { useState } = React;

  function App() {
    const [message, setMessage] = useState('');
    const [status, setStatus] = useState({ text: '', type: 'idle' });
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleSubmit = async (event) => {
      event.preventDefault();
      const trimmed = message.trim();

      if (!trimmed) {
        setStatus({ text: '请输入内容再提交。', type: 'error' });
        return;
      }

      setIsSubmitting(true);
      setStatus({ text: '发送中...', type: 'info' });

      try {
        const response = await fetch('/api/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ message: trimmed }),
        });

        if (!response.ok) {
          const payload = await response.json().catch(() => ({}));
          const error = payload.error || '服务器返回了错误。';
          throw new Error(error);
        }

        setStatus({ text: '提交成功！', type: 'success' });
        setMessage('');
      } catch (error) {
        console.error(error);
        setStatus({
          text: error.message || '提交失败，请稍后再试。',
          type: 'error',
        });
      } finally {
        setIsSubmitting(false);
      }
    };

    return React.createElement(
      'main',
      { className: 'container' },
      React.createElement('h1', null, '日志测试页面'),
      React.createElement(
        'p',
        null,
        '在下方输入任意文字并点击提交，后台会记录这段文字。'
      ),
      React.createElement(
        'form',
        { onSubmit: handleSubmit, autoComplete: 'off' },
        React.createElement(
          'label',
          { htmlFor: 'message-input' },
          '输入内容'
        ),
        React.createElement('textarea', {
          id: 'message-input',
          name: 'message',
          rows: 4,
          placeholder: '在这里输入...',
          required: true,
          value: message,
          onChange: (event) => setMessage(event.target.value),
          disabled: isSubmitting,
        }),
        React.createElement(
          'button',
          { type: 'submit', disabled: isSubmitting },
          isSubmitting ? '提交中…' : '提交'
        )
      ),
      React.createElement(StatusMessage, { status })
    );
  }

  function StatusMessage({ status }) {
    return React.createElement(
      'p',
      {
        id: 'status',
        role: 'status',
        'aria-live': 'polite',
        'data-status': status.type || 'idle',
      },
      status.text
    );
  }

  document.addEventListener('DOMContentLoaded', () => {
    const rootElement = document.getElementById('root');
    if (!rootElement) {
      console.error('Root element not found.');
      return;
    }

    const root = ReactDOM.createRoot(rootElement);
    root.render(React.createElement(App));
  });
})();
