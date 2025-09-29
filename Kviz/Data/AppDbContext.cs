using Microsoft.EntityFrameworkCore;
using Kviz.Models;

namespace Kviz.Data
{
    public class AppDbContext:DbContext
    {

        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

        //db set dodajem za svaki model

        public DbSet<User> Users { get; set; }
        public DbSet<Quiz> Quizzes { get; set; }
        public DbSet<Question> Questions { get; set; }
        public DbSet<AnswerOption>AnswerOptions { get; set; }
        public DbSet<UserAnswer> UserAnswers { get; set; }
        public DbSet<UserQuizResult> UserQuizResults { get; set; }


        //da ukloni cascade delete 
        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<UserAnswer>()
                .HasOne(ua => ua.UserQuizResult)
                .WithMany(uqr => uqr.UserAnswers)
                .HasForeignKey(ua => ua.UserQuizResultId)
                .OnDelete(DeleteBehavior.Restrict); // ovde ukloni cascade delete
        }

    }
}
