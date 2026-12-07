import styles from './UserInfo.module.css';
import image from '../../assets/images/Icon.svg';
function UserInfo({ author, date, vertical = false }) {
  return (
    <div className={`${styles.userInfo} ${vertical ? styles.vertical : ''}`}>
      <img className={styles.image}
        src={author.image || image}
        alt={author.username}
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = image;
        }}
      />
      <div className={styles.text}>
        <span className={styles.semiBold}>{author.username}</span>
        {date && (
          <span className={styles.regular}>
            {new Date(date).toLocaleDateString('en-GB', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
            })}
          </span>
        )}
      </div>
    </div>
  );
}
export default UserInfo;