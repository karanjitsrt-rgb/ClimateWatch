import org.apache.spark.sql.SparkSession
import org.apache.spark.sql.functions._
import org.apache.spark.sql.types._

object ClimateWatch {
  // CSV columns: time, temperature_2m_max, temperature_2m_min, precipitation_sum
  def run(inputPath: String, outputPath: String): Unit = {
    val spark = SparkSession.builder().appName("ClimateWatch Weather Analyzer").getOrCreate()
    val schema = StructType(Seq(
      StructField("time", StringType), StructField("temperature_2m_max", DoubleType),
      StructField("temperature_2m_min", DoubleType), StructField("precipitation_sum", DoubleType)))
    val weather = spark.read.option("header","true").schema(schema).csv(inputPath)
      .withColumn("date", to_date(col("time"))).withColumn("year", year(col("date")))
      .withColumn("month", month(col("date")))
      .withColumn("mean_temp", (col("temperature_2m_max")+col("temperature_2m_min"))/2.0)
      .filter(col("date").isNotNull && col("mean_temp").isNotNull)
    println("CLIMATEWATCH DATA SUMMARY")
    weather.describe("mean_temp","precipitation_sum").show()
    val monthly = weather.groupBy("year","month")
      .agg(round(avg("mean_temp"),2).as("avg_temperature"),
           round(avg("precipitation_sum"),2).as("avg_daily_precipitation"),count(lit(1)).as("days"))
      .orderBy("year","month")
    monthly.show(36,false)
    monthly.coalesce(1).write.mode("overwrite").option("header","true").csv(outputPath+"/monthly")
    val seasonal = weather.withColumn("season",
    when(col("month").isin(6,7,8,9),"Monsoon")
    .when(col("month").isin(3,4,5),"Summer")
    .when(col("month").isin(12,1,2),"Winter")
    .otherwise("Other"))
    .groupBy("year","season")
    .agg(
        round(avg("mean_temp"),2).as("avg_temperature"),
        round(sum("precipitation_sum"),2).as("total_precipitation")
    )
    seasonal.show(30,false)
    seasonal.coalesce(1).write.mode("overwrite").option("header","true").csv(outputPath+"/seasonal")
    val baseline = weather.groupBy("year").agg(avg("mean_temp").as("year_mean"))
    val anomalies = weather.join(baseline,Seq("year"))
      .withColumn("temperature_anomaly",round(col("mean_temp")-col("year_mean"),2))
      .select("date","year","month","mean_temp","year_mean","temperature_anomaly")
    anomalies.coalesce(1).write.mode("overwrite").option("header","true").csv(outputPath+"/anomalies")
    weather.agg(round(avg("mean_temp"),2).as("overall_mean_temperature"),
      max("temperature_2m_max").as("highest_max_temperature"),
      min("temperature_2m_min").as("lowest_min_temperature"),
      round(sum("precipitation_sum"),2).as("total_precipitation"),count(lit(1)).as("record_count"))
      .coalesce(1).write.mode("overwrite").option("header","true").csv(outputPath+"/summary")
    println("ClimateWatch outputs saved to "+outputPath)
  }
}
